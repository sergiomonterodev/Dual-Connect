<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Candidatura;
use App\Models\Ciclo;
use App\Models\Evaluacion;
use App\Models\Notificacion;
use App\Models\Vacante;
use App\Services\PlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class EmpresaController extends Controller
{
    private function publicStorageUrl(Request $request, ?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $normalizedPath = parse_url($path, PHP_URL_PATH) ?: $path;
        $normalizedPath = '/' . ltrim($normalizedPath, '/');

        $encodedPath = implode('/', array_map(
            static fn(string $segment): string => rawurlencode($segment),
            array_filter(explode('/', ltrim($normalizedPath, '/')), static fn(string $segment): bool => $segment !== '')
        ));

        if ($encodedPath === '') {
            return null;
        }

        $normalizedPath = '/' . $encodedPath;

        if (! str_starts_with($normalizedPath, '/storage/')) {
            $normalizedPath = '/storage/' . ltrim($normalizedPath, '/');
        }

        return rtrim($request->getSchemeAndHttpHost(), '/') . $normalizedPath;
    }

    private function companyLogoUrl(Request $request, string $companyName): string
    {
        return $this->publicStorageUrl($request, 'imagenes/Empresas/' . $companyName . '.png');
    }

    private function mapVacanteForDashboard(Vacante $vacante, Request $request, ?string $empresaLogoUrl = null): array
    {
        $hoy = Carbon::now()->startOfDay();
        $fechaPublicacion = $vacante->fecha_publicacion instanceof Carbon
            ? $vacante->fecha_publicacion->copy()
            : Carbon::parse($vacante->fecha_publicacion);
        $estadoActual = strtolower((string) $vacante->estado);
        $cerradaManualmente = $estadoActual === 'cerrada';

        // Regla actual: cada vacante permanece abierta 30 dias desde su publicacion.
        $fechaCierre = $fechaPublicacion->copy()->addDays(30);
        $esCerrada = $cerradaManualmente || $hoy->greaterThanOrEqualTo($fechaCierre->copy()->startOfDay());
        $diasRestantes = $esCerrada ? 0 : $hoy->diffInDays($fechaCierre, false);

        return [
            'id'            => $vacante->id_vacante,
            'id_ciclo'      => $vacante->id_ciclo,
            'titulo'        => $vacante->titulo,
            'descripcion'   => $vacante->descripcion,
            'empresa_logo_url' => $empresaLogoUrl,
            'municipio'     => $vacante->municipio,
            'modalidad'     => $vacante->modalidad,
            'estado'        => $esCerrada ? 'Cerrada' : 'Abierta',
            'es_cerrada'    => $esCerrada,
            'ciclo'         => $vacante->ciclo?->nombre ?? '-',
            'num_plazas'    => $vacante->num_plazas,
            'fecha_cierre'  => $fechaCierre->toDateString(),
            'dias_restantes' => $diasRestantes,
            'candidaturas'  => $vacante->candidaturas_count,
            'inscritos'     => $vacante->candidaturas
                ->map(fn($candidatura) => [
                    'id' => $candidatura->id_candidatura,
                    'nombre' => $candidatura->alumno?->usuario?->nombre ?? 'Alumno',
                    'estado' => $candidatura->estado,
                    'fecha' => $candidatura->created_at?->diffForHumans() ?? '-',
                    'detalles' => [
                        'dni' => $candidatura->alumno?->dni,
                        'curso' => $candidatura->alumno?->curso,
                        'ciclo' => $candidatura->alumno?->ciclo?->nombre,
                        'municipio' => $candidatura->alumno?->municipio,
                        'disponibilidad' => $candidatura->alumno?->disponibilidad,
                        'foto_url' => $this->publicStorageUrl($request, $candidatura->alumno?->foto_url),
                        'cv_url' => $this->publicStorageUrl($request, $candidatura->alumno?->cv_url),
                    ],
                    'evaluacion' => $candidatura->evaluacion
                        ? ['nota' => $candidatura->evaluacion->nota, 'comentario' => $candidatura->evaluacion->comentario]
                        : null,
                ])
                ->values(),
        ];
    }

    /**
     * Devuelve los datos del dashboard para la empresa autenticada:
     * - Sus vacantes activas con ciclo y número de candidaturas
     * - Candidaturas recientes en sus vacantes
     * - Candidatos recomendados (últimos alumnos registrados)
     */
    public function dashboard(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $empresa = $usuario->empresa;

        if (!$empresa) {
            return response()->json(['error' => 'No empresa record found for this user.'], 403);
        }

        // Vacantes de la empresa con ciclo relacionado y contador de candidaturas
        $empresaLogoUrl = $this->companyLogoUrl($request, $empresa->nombre);

        $vacantes = Vacante::where('id_empresa', $empresa->id_empresa)
            ->with([
                'ciclo:id_ciclo,nombre',
                'candidaturas' => fn($query) => $query
                    ->with([
                        'alumno:id_alumno,id_usuario,id_ciclo,dni,curso,disponibilidad,municipio,foto_url,cv_url',
                        'alumno.usuario:id_usuario,nombre',
                        'alumno.ciclo:id_ciclo,nombre',
                        'evaluacion',
                    ])
                    ->orderByDesc('created_at'),
            ])
            ->withCount('candidaturas')
            ->orderByDesc('fecha_publicacion')
            ->get()
            ->map(fn($v) => $this->mapVacanteForDashboard($v, $request, $empresaLogoUrl));

        $vacanteIds = Vacante::where('id_empresa', $empresa->id_empresa)
            ->pluck('id_vacante');

        // Candidaturas recientes en vacantes de la empresa
        $candidaturasRecientes = Candidatura::whereIn('id_vacante', $vacanteIds)
            ->with([
                'alumno.usuario:id_usuario,nombre',
                'vacante:id_vacante,titulo,municipio,modalidad',
            ])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn($c) => [
                'id'        => $c->id_candidatura,
                'candidato' => $c->alumno?->usuario?->nombre ?? 'Alumno',
                'vacante'   => $c->vacante?->titulo ?? '-',
                'municipio' => $c->vacante?->municipio ?? '-',
                'modalidad' => $c->vacante?->modalidad ?? '-',
                'estado'    => $c->estado,
                'fecha'     => $c->created_at?->diffForHumans() ?? '-',
            ]);

        // Candidatos recomendados: últimos alumnos con ciclo y disponibilidad
        $candidatos = Alumno::with([
                'usuario:id_usuario,nombre',
                'ciclo:id_ciclo,nombre',
            ])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn($a) => [
                'id'            => $a->id_alumno,
                'nombre'        => $a->usuario?->nombre ?? 'Alumno',
                'ciclo'         => $a->ciclo?->nombre ?? '-',
                'municipio'     => $a->municipio,
                'disponibilidad' => $a->disponibilidad,
            ]);

        $planService = new PlanService();
        $plan = $empresa->plan ?? 'start';
        $limites = $planService->getLimitsEmpresa($plan);
        $uso = $planService->getUsoEmpresa($empresa);

        return response()->json([
            'perfil' => [
                'nombre'    => $empresa->nombre,
                'logo_url'  => $empresaLogoUrl,
                'foto_url'  => $usuario->foto_url,
                'sector'    => $empresa->sector,
                'municipio' => $empresa->municipio,
                'direccion' => $empresa->direccion,
                'telefono'  => $empresa->telefono,
                'email'     => $empresa->email,
                'cif'       => $empresa->cif,
            ],
            'plan'    => $plan,
            'limites' => $limites,
            'uso'     => $uso,
            'vacantes'              => $vacantes,
            'vacantes_activas'      => $vacantes->where('es_cerrada', false)->values(),
            'vacantes_cerradas'     => $vacantes->where('es_cerrada', true)->values(),
            'ciclos'               => Ciclo::orderBy('nombre')->get(['id_ciclo', 'nombre'])
                ->map(fn($ciclo) => [
                    'id' => $ciclo->id_ciclo,
                    'nombre' => $ciclo->nombre,
                ])
                ->values(),
            'candidaturas_recientes' => $candidaturasRecientes,
            'candidatos_recomendados' => $candidatos,
        ]);
    }

    public function updatePerfil(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $data = $request->validate([
            'nombre'    => ['required', 'string', 'max:255'],
            'sector'    => ['required', 'string', 'max:255'],
            'municipio' => ['required', 'string', 'max:255'],
            'direccion' => ['required', 'string', 'max:255'],
            'telefono'  => ['required', 'string', 'regex:/^[0-9]{9}$/'],
            'email'     => ['required', 'email', 'max:255'],
        ]);

        $usuario->update(['nombre' => $data['nombre'], 'email' => $data['email']]);
        $empresa->update([
            'nombre'    => $data['nombre'],
            'sector'    => $data['sector'],
            'municipio' => $data['municipio'],
            'direccion' => $data['direccion'],
            'telefono'  => $data['telefono'],
            'email'     => $data['email'],
        ]);

        return response()->json([
            'message' => 'Perfil actualizado correctamente.',
            'perfil'  => [
                'nombre'    => $empresa->nombre,
                'logo_url'  => $this->companyLogoUrl($request, $empresa->nombre),
                'foto_url'  => $usuario->foto_url,
                'sector'    => $empresa->sector,
                'municipio' => $empresa->municipio,
                'direccion' => $empresa->direccion,
                'telefono'  => $empresa->telefono,
                'email'     => $empresa->email,
                'cif'       => $empresa->cif,
            ],
        ]);
    }

    public function uploadFoto(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();

        $request->validate([
            'foto' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $path = $request->file('foto')->store('fotos', 'public');
        $url = $this->publicStorageUrl($request, $path);

        $usuario->update(['foto_url' => $url]);

        return response()->json(['message' => 'Foto actualizada.', 'foto_url' => $url]);
    }

    public function createVacante(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $planService = new PlanService();
        if (!$planService->canCreateVacante($empresa)) {
            return response()->json(['message' => 'Has alcanzado el límite de vacantes activas de tu plan.', 'upgrade_required' => true], 403);
        }

        $data = $request->validate([
            'id_ciclo' => ['required', 'exists:ciclos,id_ciclo'],
            'titulo' => ['required', 'string', 'max:255'],
            'descripcion' => ['required', 'string', 'min:20'],
            'modalidad' => ['required', 'in:Presencial,Remoto,Híbrido'],
            'municipio' => ['required', 'string', 'max:255'],
            'num_plazas' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        $vacante = Vacante::create([
            'id_empresa' => $empresa->id_empresa,
            'id_ciclo' => $data['id_ciclo'],
            'titulo' => $data['titulo'],
            'descripcion' => $data['descripcion'],
            'modalidad' => $data['modalidad'],
            'municipio' => $data['municipio'],
            'num_plazas' => $data['num_plazas'],
            'fecha_publicacion' => Carbon::today()->toDateString(),
            'estado' => 'Abierta',
        ]);

        $vacante->load([
            'ciclo:id_ciclo,nombre',
            'candidaturas' => fn($query) => $query
                ->with([
                    'alumno:id_alumno,id_usuario,id_ciclo,dni,curso,disponibilidad,municipio,foto_url,cv_url',
                    'alumno.usuario:id_usuario,nombre',
                    'alumno.ciclo:id_ciclo,nombre',
                ])
                ->orderByDesc('created_at'),
        ])->loadCount('candidaturas');

        return response()->json([
            'message' => 'Vacante creada correctamente.',
            'vacante' => $this->mapVacanteForDashboard($vacante, $request, $this->companyLogoUrl($request, $empresa->nombre)),
        ], 201);
    }

    public function updateVacante(Request $request, Vacante $vacante): JsonResponse
    {
        /** @var \\App\\Models\\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        if ($vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes editar esta vacante.'], 403);
        }

        $data = $request->validate([
            'id_ciclo' => ['required', 'exists:ciclos,id_ciclo'],
            'titulo' => ['required', 'string', 'max:255'],
            'descripcion' => ['required', 'string', 'min:20'],
            'modalidad' => ['required', 'in:Presencial,Remoto,Híbrido'],
            'municipio' => ['required', 'string', 'max:255'],
            'num_plazas' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        $vacante->update([
            'id_ciclo' => $data['id_ciclo'],
            'titulo' => $data['titulo'],
            'descripcion' => $data['descripcion'],
            'modalidad' => $data['modalidad'],
            'municipio' => $data['municipio'],
            'num_plazas' => $data['num_plazas'],
        ]);

        $vacante->load([
            'ciclo:id_ciclo,nombre',
            'candidaturas' => fn($query) => $query
                ->with([
                    'alumno:id_alumno,id_usuario,id_ciclo,dni,curso,disponibilidad,municipio,foto_url,cv_url',
                    'alumno.usuario:id_usuario,nombre',
                    'alumno.ciclo:id_ciclo,nombre',
                ])
                ->orderByDesc('created_at'),
        ])->loadCount('candidaturas');

        return response()->json([
            'message' => 'Vacante actualizada correctamente.',
            'vacante' => $this->mapVacanteForDashboard($vacante, $request, $this->companyLogoUrl($request, $empresa->nombre)),
        ]);
    }

    public function deleteVacante(Request $request, Vacante $vacante): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        if ($vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes eliminar esta vacante.'], 403);
        }

        $vacante->delete();

        return response()->json(['message' => 'Vacante eliminada correctamente.']);
    }

    public function closeVacante(Request $request, Vacante $vacante): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        if ($vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes cerrar esta vacante.'], 403);
        }

        $vacante->update(['estado' => 'Cerrada']);

        $vacante->load([
            'ciclo:id_ciclo,nombre',
            'candidaturas' => fn($query) => $query
                ->with([
                    'alumno:id_alumno,id_usuario,id_ciclo,dni,curso,disponibilidad,municipio,foto_url,cv_url',
                    'alumno.usuario:id_usuario,nombre',
                    'alumno.ciclo:id_ciclo,nombre',
                    'evaluacion',
                ])
                ->orderByDesc('created_at'),
        ])->loadCount('candidaturas');

        return response()->json([
            'message' => 'Vacante cerrada correctamente.',
            'vacante' => $this->mapVacanteForDashboard($vacante, $request, $this->companyLogoUrl($request, $empresa->nombre)),
        ]);
    }

    public function updateCandidaturaEstado(Request $request, Candidatura $candidatura): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $data = $request->validate([
            'estado' => ['required', 'in:Aceptada,Rechazada'],
        ]);

        $candidatura->load([
            'vacante:id_vacante,id_empresa,titulo',
            'alumno:id_alumno,id_usuario',
        ]);

        if (! $candidatura->vacante || $candidatura->vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes gestionar esta candidatura.'], 403);
        }

        $candidatura->update([
            'estado' => $data['estado'],
        ]);

        $alumnoUsuarioId = $candidatura->alumno?->id_usuario;
        if ($alumnoUsuarioId) {
            $nombreVacante = $candidatura->vacante?->titulo ?? 'una vacante';
            $msg = $data['estado'] === 'Aceptada'
                ? "Tu candidatura a \"{$nombreVacante}\" ha sido aceptada."
                : "Tu candidatura a \"{$nombreVacante}\" ha sido rechazada.";
            Notificacion::create(['id_usuario' => $alumnoUsuarioId, 'mensaje' => $msg, 'leida' => false]);
        }

        return response()->json([
            'message' => 'Estado de la candidatura actualizado.',
            'candidatura' => [
                'id' => $candidatura->id_candidatura,
                'estado' => $candidatura->estado,
            ],
        ]);
    }

    public function evaluarAlumno(Request $request, Candidatura $candidatura): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $candidatura->load('vacante:id_vacante,id_empresa');

        if (! $candidatura->vacante || $candidatura->vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes gestionar esta candidatura.'], 403);
        }

        $planService = new PlanService();
        if (!$planService->canEvaluate($empresa)) {
            return response()->json(['message' => 'Tu plan no incluye evaluación de alumnos.', 'upgrade_required' => true], 403);
        }

        if ($candidatura->estado !== 'Aceptada') {
            return response()->json(['message' => 'Solo puedes evaluar candidaturas aceptadas.'], 422);
        }

        $data = $request->validate([
            'nota'       => ['required', 'integer', 'min:1', 'max:10'],
            'comentario' => ['nullable', 'string', 'max:1000'],
        ]);

        $evaluacion = Evaluacion::updateOrCreate(
            ['id_candidatura' => $candidatura->id_candidatura],
            ['nota' => $data['nota'], 'comentario' => $data['comentario'] ?? null]
        );

        return response()->json([
            'evaluacion' => [
                'nota'       => $evaluacion->nota,
                'comentario' => $evaluacion->comentario,
            ],
        ]);
    }

    public function getPlan(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $planService = new PlanService();
        $plan = $empresa->plan ?? 'start';

        return response()->json([
            'plan'    => $plan,
            'limites' => $planService->getLimitsEmpresa($plan),
            'uso'     => $planService->getUsoEmpresa($empresa),
        ]);
    }

    public function updatePlan(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $empresa = $usuario->empresa;

        if (! $empresa) {
            return response()->json(['message' => 'No se ha encontrado el perfil de empresa.'], 403);
        }

        $data = $request->validate([
            'plan' => ['required', 'in:start,growth,pro'],
        ]);

        $empresa->update(['plan' => $data['plan']]);

        $planService = new PlanService();

        return response()->json([
            'plan'    => $empresa->plan,
            'limites' => $planService->getLimitsEmpresa($empresa->plan),
            'uso'     => $planService->getUsoEmpresa($empresa),
        ]);
    }
}
