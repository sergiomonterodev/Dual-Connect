<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Candidatura;
use App\Models\Centro;
use App\Models\Convenio;
use App\Models\EntradaDiario;
use App\Models\Empresa;
use App\Services\PlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class CentroController extends Controller
{
    private function resolveCentroPhotoPath(Centro $centro): ?string
    {
        if ($centro->foto_url) {
            return $centro->foto_url;
        }

        $defaultPath = 'imagenes/centros/Centro' . str_pad((string) $centro->id_centro, 2, '0', STR_PAD_LEFT) . '.png';

        return Storage::disk('public')->exists($defaultPath) ? $defaultPath : null;
    }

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
        $normalizedPath = '/' . $encodedPath;

        if (! str_starts_with($normalizedPath, '/storage/')) {
            $normalizedPath = '/storage/' . ltrim($normalizedPath, '/');
        }

        $baseUrl = rtrim((string) config('app.url', ''), '/');
        if ($baseUrl === '') {
            $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        }

        return $baseUrl . $normalizedPath;
    }

    public function dashboard(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['error' => 'No centro record found for this user.'], 403);
        }

        $alumnosBase = Alumno::where('id_centro', $centro->id_centro);
        $alumnoIds = (clone $alumnosBase)->pluck('id_alumno');

        $alumnosRecientes = (clone $alumnosBase)
            ->with([
                'usuario:id_usuario,nombre,apellidos,email',
                'ciclo:id_ciclo,nombre',
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($alumno) => [
                'id' => $alumno->id_alumno,
                'nombre' => trim(($alumno->usuario?->nombre ?? '') . ' ' . ($alumno->usuario?->apellidos ?? '')),
                'email' => $alumno->usuario?->email,
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
                'curso' => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio' => $alumno->municipio,
            ]);

        $candidaturasTotales = Candidatura::whereIn('id_alumno', $alumnoIds)->count();
        $alumnosConCandidaturas = Candidatura::whereIn('id_alumno', $alumnoIds)
            ->distinct('id_alumno')
            ->count('id_alumno');

        $conveniosTotales = Convenio::where('id_centro', $centro->id_centro)->count();

        $planService = new PlanService();
        $plan = $centro->plan ?? 'esencial';
        $limites = $planService->getLimitsCentro($plan);
        $uso = $planService->getUsoCentro($centro);

        return response()->json([
            'plan'    => $plan,
            'limites' => $limites,
            'uso'     => $uso,
            'perfil' => [
                'nombre' => $centro->nombre,
                'codigo_centro' => $centro->codigo_centro,
                'municipio' => $centro->municipio,
                'direccion' => $centro->direccion,
                'telefono' => $centro->telefono,
                'email' => $centro->email,
                'foto_url' => $this->publicStorageUrl($request, $this->resolveCentroPhotoPath($centro)),
            ],
            'resumen' => [
                'nombre' => $centro->nombre,
                'codigo' => $centro->codigo_centro,
                'municipio' => $centro->municipio,
                'alumnos_totales' => $alumnoIds->count(),
                'alumnos_con_candidaturas' => $alumnosConCandidaturas,
                'candidaturas_totales' => $candidaturasTotales,
                'convenios_totales' => $conveniosTotales,
            ],
            'alumnos_recientes' => $alumnosRecientes,
        ]);
    }

    public function updatePerfil(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'codigo_centro' => [
                'required',
                'string',
                'max:255',
                Rule::unique('centros', 'codigo_centro')->ignore($centro->id_centro, 'id_centro'),
            ],
            'municipio' => ['required', 'string', 'max:255'],
            'direccion' => ['required', 'string', 'max:255'],
            'telefono' => [
                'required',
                'string',
                'max:20',
                Rule::unique('centros', 'telefono')->ignore($centro->id_centro, 'id_centro'),
            ],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('centros', 'email')->ignore($centro->id_centro, 'id_centro'),
            ],
        ]);

        $centro->update([
            'nombre' => $data['nombre'],
            'codigo_centro' => $data['codigo_centro'],
            'municipio' => $data['municipio'],
            'direccion' => $data['direccion'],
            'telefono' => $data['telefono'],
            'email' => $data['email'],
        ]);

        return response()->json([
            'message' => 'Perfil actualizado correctamente.',
            'perfil' => [
                'nombre' => $centro->nombre,
                'codigo_centro' => $centro->codigo_centro,
                'municipio' => $centro->municipio,
                'direccion' => $centro->direccion,
                'telefono' => $centro->telefono,
                'email' => $centro->email,
                'foto_url' => $this->publicStorageUrl($request, $this->resolveCentroPhotoPath($centro)),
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

        $centro = $usuario->centro;

        if (! $centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        $file = $request->file('foto');
        $filename = 'centro_' . $centro->id_centro . '_' . Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('imagenes/centros', $filename, 'public');

        $centro->update(['foto_url' => $path]);

        $url = $this->publicStorageUrl($request, $path);

        return response()->json(['message' => 'Foto actualizada.', 'foto_url' => $url]);
    }

    public function convenios(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['error' => 'No centro record found for this user.'], 403);
        }

        $alumnoIds = Alumno::where('id_centro', $centro->id_centro)->pluck('id_alumno');

        $convenios = Convenio::where('id_centro', $centro->id_centro)
            ->with('empresa:id_empresa,nombre,sector,municipio')
            ->orderByDesc('fecha_inicio')
            ->get()
            ->map(function ($convenio) use ($alumnoIds) {
                $alumnosEnPracticas = Candidatura::whereIn('id_alumno', $alumnoIds)
                    ->whereHas('vacante', fn($q) => $q->where('id_empresa', $convenio->id_empresa))
                    ->where('estado', 'Aceptada')
                    ->whereHas('alumno', fn($q) => $q->has('entradasDiario', '>=', 4))
                    ->count();

                return [
                    'id' => $convenio->id_convenio,
                    'empresa_id' => $convenio->id_empresa,
                    'empresa' => $convenio->empresa?->nombre ?? '-',
                    'sector' => $convenio->empresa?->sector ?? '-',
                    'municipio' => $convenio->empresa?->municipio ?? '-',
                    'fecha_inicio' => $convenio->fecha_inicio,
                    'estado' => $convenio->estado,
                    'alumnos_en_practicas' => $alumnosEnPracticas,
                ];
            });

        return response()->json(['convenios' => $convenios]);
    }

    public function createConvenio(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['error' => 'No centro record found for this user.'], 403);
        }

        $data = $request->validate([
            'id_empresa' => ['required', 'integer', 'exists:empresas,id_empresa'],
            'fecha_inicio' => ['required', 'date'],
            'estado' => ['required', 'string', 'in:Activo,Inactivo'],
        ]);

        $planService = new PlanService();
        if (!$planService->canCreateConvenio($centro)) {
            return response()->json(['message' => 'Has alcanzado el límite de convenios de tu plan.', 'upgrade_required' => true], 403);
        }

        $exists = Convenio::where('id_centro', $centro->id_centro)
            ->where('id_empresa', $data['id_empresa'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Ya existe un convenio con esta empresa.'], 409);
        }

        $convenio = Convenio::create([
            'id_centro' => $centro->id_centro,
            'id_empresa' => $data['id_empresa'],
            'fecha_inicio' => $data['fecha_inicio'],
            'estado' => $data['estado'],
        ]);

        $convenio->load('empresa:id_empresa,nombre,sector,municipio');

        return response()->json([
            'message' => 'Convenio creado correctamente.',
            'convenio' => [
                'id' => $convenio->id_convenio,
                'empresa_id' => $convenio->id_empresa,
                'empresa' => $convenio->empresa?->nombre ?? '-',
                'sector' => $convenio->empresa?->sector ?? '-',
                'municipio' => $convenio->empresa?->municipio ?? '-',
                'fecha_inicio' => $convenio->fecha_inicio,
                'estado' => $convenio->estado,
                'alumnos_en_practicas' => 0,
            ],
        ], 201);
    }

    public function deleteConvenio(Request $request, Convenio $convenio): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (!$centro || $convenio->id_centro !== $centro->id_centro) {
            return response()->json(['message' => 'No puedes eliminar este convenio.'], 403);
        }

        $convenio->delete();

        return response()->json(['message' => 'Convenio eliminado correctamente.']);
    }

    public function empresasDisponibles(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['error' => 'No centro record found for this user.'], 403);
        }

        $empresasConConvenio = Convenio::where('id_centro', $centro->id_centro)->pluck('id_empresa');

        $empresas = Empresa::whereNotIn('id_empresa', $empresasConConvenio)
            ->orderBy('nombre')
            ->get(['id_empresa', 'nombre', 'sector', 'municipio'])
            ->map(fn($e) => [
                'id' => $e->id_empresa,
                'nombre' => $e->nombre,
                'sector' => $e->sector,
                'municipio' => $e->municipio,
            ]);

        return response()->json(['empresas' => $empresas]);
    }

    public function seguimiento(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $centro = $usuario->centro;

        if (!$centro) {
            return response()->json(['error' => 'No centro record found for this user.'], 403);
        }

        $alumnos = Alumno::where('id_centro', $centro->id_centro)
            ->with([
                'usuario:id_usuario,nombre,apellidos,email',
                'ciclo:id_ciclo,nombre',
                'candidaturas' => fn($q) => $q
                    ->with([
                        'vacante' => fn($q2) => $q2
                            ->select('id_vacante', 'id_empresa', 'titulo', 'municipio')
                            ->with('empresa:id_empresa,nombre,sector,municipio'),
                    ])
                    ->orderByDesc('fecha_solicitud'),
            ])
            ->withCount('entradasDiario')
            ->orderBy('id_alumno')
            ->get()
            ->map(function ($alumno) {
                $candidaturas = $alumno->candidaturas;
                $aceptada = $candidaturas->firstWhere('estado', 'Aceptada');
                $entradasDiario = (int) ($alumno->entradas_diario_count ?? 0);

                $estado = 'Sin candidaturas';
                $empresa_asignada = null;

                if ($aceptada) {
                    $estado = $entradasDiario >= 4
                        ? 'En prácticas'
                        : 'Pendiente diario (min 4)';
                    $empresa_asignada = [
                        'nombre' => $aceptada->vacante?->empresa?->nombre ?? '-',
                        'sector' => $aceptada->vacante?->empresa?->sector ?? '-',
                        'municipio' => $aceptada->vacante?->municipio ?? '-',
                        'vacante_titulo' => $aceptada->vacante?->titulo ?? '-',
                    ];
                } elseif ($candidaturas->isNotEmpty()) {
                    $estado = 'Con candidaturas';
                }

                return [
                    'id' => $alumno->id_alumno,
                    'nombre' => trim(($alumno->usuario?->nombre ?? '') . ' ' . ($alumno->usuario?->apellidos ?? '')),
                    'email' => $alumno->usuario?->email,
                    'ciclo' => $alumno->ciclo?->nombre ?? '-',
                    'curso' => $alumno->curso,
                    'municipio' => $alumno->municipio,
                    'disponibilidad' => $alumno->disponibilidad,
                    'entradas_diario' => $entradasDiario,
                    'total_candidaturas' => $candidaturas->count(),
                    'estado' => $estado,
                    'empresa_asignada' => $empresa_asignada,
                ];
            });

        return response()->json(['alumnos' => $alumnos]);
    }

    public function alumnoDiario(Request $request, Alumno $alumno): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (! $centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        if ((int) $alumno->id_centro !== (int) $centro->id_centro) {
            return response()->json(['message' => 'No puedes consultar el diario de este alumno.'], 403);
        }

        $alumno->load([
            'usuario:id_usuario,nombre,apellidos,email',
            'ciclo:id_ciclo,nombre',
        ]);

        $entradas = EntradaDiario::where('id_alumno', $alumno->id_alumno)
            ->orderByDesc('fecha')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($entrada) => [
                'id' => $entrada->id_entrada,
                'titulo' => $entrada->titulo,
                'contenido' => $entrada->contenido,
                'fecha' => $entrada->fecha,
                'horas' => $entrada->horas,
                'created_at' => $entrada->created_at?->format('Y-m-d H:i:s'),
            ]);

        return response()->json([
            'alumno' => [
                'id' => $alumno->id_alumno,
                'nombre' => trim(($alumno->usuario?->nombre ?? '') . ' ' . ($alumno->usuario?->apellidos ?? '')),
                'email' => $alumno->usuario?->email,
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
                'curso' => $alumno->curso,
            ],
            'detalles' => [
                'dni' => $alumno->dni,
                'sexo' => $alumno->sexo,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio' => $alumno->municipio,
                'foto_url' => $this->publicStorageUrl($request, $alumno->foto_url),
                'cv_url' => $this->publicStorageUrl($request, $alumno->cv_url),
                'cv_file_name' => $alumno->cv_url ? 'CV cargado' : null,
            ],
            'entradas' => $entradas,
        ]);
    }

    public function getPlan(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (! $centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        $planService = new PlanService();
        $plan = $centro->plan ?? 'esencial';

        return response()->json([
            'plan'    => $plan,
            'limites' => $planService->getLimitsCentro($plan),
            'uso'     => $planService->getUsoCentro($centro),
        ]);
    }

    public function updatePlan(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (! $centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        $data = $request->validate([
            'plan' => ['required', 'in:esencial,plus,avanzado'],
        ]);

        $centro->update(['plan' => $data['plan']]);

        $planService = new PlanService();

        return response()->json([
            'plan'    => $centro->plan,
            'limites' => $planService->getLimitsCentro($centro->plan),
            'uso'     => $planService->getUsoCentro($centro),
        ]);
    }

    public function exportarSeguimiento(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $centro = $usuario->centro;

        if (! $centro) {
            return response()->json(['message' => 'No se ha encontrado el perfil de centro.'], 403);
        }

        $planService = new PlanService();
        if (! $planService->canExportCsv($centro)) {
            return response()->json(['message' => 'La exportación CSV requiere plan Plus o superior.'], 403);
        }

        $alumnos = Alumno::where('id_centro', $centro->id_centro)
            ->with([
                'usuario:id_usuario,nombre,apellidos,email',
                'ciclo:id_ciclo,nombre',
                'candidaturas.vacante.empresa:id_empresa,nombre',
            ])
            ->withCount('entradasDiario')
            ->get();

        $rows = [['Nombre', 'Email', 'Ciclo', 'Curso', 'Municipio', 'Disponibilidad', 'Entradas Diario', 'Empresa Asignada', 'Vacante']];

        foreach ($alumnos as $alumno) {
            $aceptada = $alumno->candidaturas->firstWhere('estado', 'Aceptada');
            $rows[] = [
                trim(($alumno->usuario?->nombre ?? '') . ' ' . ($alumno->usuario?->apellidos ?? '')),
                $alumno->usuario?->email ?? '-',
                $alumno->ciclo?->nombre ?? '-',
                $alumno->curso ?? '-',
                $alumno->municipio ?? '-',
                $alumno->disponibilidad ?? '-',
                $alumno->entradas_diario_count ?? 0,
                $aceptada?->vacante?->empresa?->nombre ?? '-',
                $aceptada?->vacante?->titulo ?? '-',
            ];
        }

        $csv = implode("\n", array_map(fn($row) => implode(';', array_map(fn($cell) => '"' . str_replace('"', '""', $cell) . '"', $row)), $rows));

        return response($csv, 200, [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="seguimiento_' . now()->format('Y-m-d') . '.csv"',
        ]);
    }
}
