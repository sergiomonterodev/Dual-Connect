<?php

namespace App\Http\Controllers;

use App\Models\Candidatura;
use App\Models\EntradaDiario;
use App\Models\Notificacion;
use App\Models\Vacante;
use App\Models\VacanteGuardada;
use App\Services\PlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AlumnoController extends Controller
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
        $normalizedPath = '/' . $encodedPath;

        if (! str_starts_with($normalizedPath, '/storage/')) {
            $normalizedPath = '/storage/' . ltrim($normalizedPath, '/');
        }

        return rtrim($request->getSchemeAndHttpHost(), '/') . $normalizedPath;
    }

    private function cvFileName(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $normalizedPath = parse_url($path, PHP_URL_PATH) ?: $path;
        $fileName = basename($normalizedPath);

        if ($fileName === '' || $fileName === '.') {
            return null;
        }

        return rawurldecode($fileName);
    }

    public function dashboard(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $alumno = $usuario->alumno()->with([
            'centro:id_centro,nombre',
            'ciclo:id_ciclo,nombre',
        ])->first();

        if (!$alumno) {
            return response()->json(['error' => 'No alumno record found for this user.'], 403);
        }

        $vacantesYaSolicitadas = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->pluck('id_vacante');

        $guardadasIds = VacanteGuardada::where('id_alumno', $alumno->id_alumno)
            ->pluck('id_vacante');

        $misCandidaturas = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->with([
                'vacante:id_vacante,id_empresa,id_ciclo,titulo,descripcion,sector_empresa,centros_colaboradores,municipio,modalidad,modalidad_detalle,dias_presenciales,lugar_practicas,permite_remoto_municipio,curso_objetivo,modulos_relacionados,competencias,tareas_principales,herramientas,objetivos_formativos,requisitos_tecnicos,requisitos_personales,requisitos_adicionales,estado,fecha_publicacion,num_plazas',
                'vacante.empresa:id_empresa,nombre',
                'vacante.ciclo:id_ciclo,nombre',
                'evaluacion',
            ])
            ->orderByDesc('fecha_solicitud')
            ->limit(8)
            ->get()
            ->map(fn($candidatura) => [
                'id' => $candidatura->id_candidatura,
                'vacante_id' => $candidatura->id_vacante,
                'estado' => $candidatura->estado,
                'fecha_solicitud' => $candidatura->fecha_solicitud?->format('Y-m-d'),
                'vacante' => $candidatura->vacante?->titulo ?? '-',
                'descripcion' => $candidatura->vacante?->descripcion,
                'empresa' => $candidatura->vacante?->empresa?->nombre ?? '-',
                'empresa_logo_url' => $candidatura->vacante?->empresa?->nombre
                    ? $this->publicStorageUrl($request, 'imagenes/empresas/' . $candidatura->vacante->empresa->nombre . '.png')
                    : null,
                'sector_empresa' => $candidatura->vacante?->sector_empresa ?? '-',
                'centros_colaboradores' => $candidatura->vacante?->centros_colaboradores,
                'ciclo' => $candidatura->vacante?->ciclo?->nombre ?? '-',
                'municipio' => $candidatura->vacante?->municipio ?? '-',
                'modalidad' => $candidatura->vacante?->modalidad ?? '-',
                'modalidad_detalle' => $candidatura->vacante?->modalidad_detalle,
                'dias_presenciales' => $candidatura->vacante?->dias_presenciales,
                'lugar_practicas' => $candidatura->vacante?->lugar_practicas,
                'permite_remoto_municipio' => $candidatura->vacante?->permite_remoto_municipio,
                'curso_objetivo' => $candidatura->vacante?->curso_objetivo,
                'modulos_relacionados' => $candidatura->vacante?->modulos_relacionados,
                'competencias' => $candidatura->vacante?->competencias,
                'tareas_principales' => $candidatura->vacante?->tareas_principales,
                'herramientas' => $candidatura->vacante?->herramientas,
                'objetivos_formativos' => $candidatura->vacante?->objetivos_formativos,
                'requisitos_tecnicos' => $candidatura->vacante?->requisitos_tecnicos,
                'requisitos_personales' => $candidatura->vacante?->requisitos_personales,
                'requisitos_adicionales' => $candidatura->vacante?->requisitos_adicionales,
                'fecha_publicacion' => $candidatura->vacante?->fecha_publicacion?->format('Y-m-d'),
                'num_plazas' => $candidatura->vacante?->num_plazas,
                'aplicada' => true,
                'guardada' => $guardadasIds->contains($candidatura->id_vacante),
                'evaluacion' => $candidatura->evaluacion
                    ? ['nota' => $candidatura->evaluacion->nota, 'comentario' => $candidatura->evaluacion->comentario]
                    : null,
            ]);

        $vacantesSugeridas = Vacante::query()
            ->where('estado', 'Abierta')
            ->with([
                'empresa:id_empresa,nombre',
                'ciclo:id_ciclo,nombre',
            ])
            ->withCount('candidaturas')
            ->orderByRaw('CASE WHEN id_ciclo = ? THEN 0 ELSE 1 END', [$alumno->id_ciclo])
            ->orderByDesc('fecha_publicacion')
            ->limit(12)
            ->get()
            ->map(fn($vacante) => [
                'id' => $vacante->id_vacante,
                'titulo' => $vacante->titulo,
                'descripcion' => $vacante->descripcion,
                'empresa' => $vacante->empresa?->nombre ?? '-',
                'empresa_logo_url' => $vacante->empresa?->nombre
                    ? $this->publicStorageUrl($request, 'imagenes/Empresas/' . $vacante->empresa->nombre . '.png')
                    : null,
                'sector_empresa' => $vacante->sector_empresa ?? '-',
                'centros_colaboradores' => $vacante->centros_colaboradores,
                'municipio' => $vacante->municipio,
                'modalidad' => $vacante->modalidad,
                'modalidad_detalle' => $vacante->modalidad_detalle,
                'dias_presenciales' => $vacante->dias_presenciales,
                'lugar_practicas' => $vacante->lugar_practicas,
                'permite_remoto_municipio' => $vacante->permite_remoto_municipio,
                'ciclo' => $vacante->ciclo?->nombre ?? '-',
                'curso_objetivo' => $vacante->curso_objetivo,
                'modulos_relacionados' => $vacante->modulos_relacionados,
                'competencias' => $vacante->competencias,
                'tareas_principales' => $vacante->tareas_principales,
                'herramientas' => $vacante->herramientas,
                'objetivos_formativos' => $vacante->objetivos_formativos,
                'requisitos_tecnicos' => $vacante->requisitos_tecnicos,
                'requisitos_personales' => $vacante->requisitos_personales,
                'requisitos_adicionales' => $vacante->requisitos_adicionales,
                'fecha_publicacion' => $vacante->fecha_publicacion?->format('Y-m-d'),
                'num_plazas' => $vacante->num_plazas,
                'estado' => $vacante->estado,
                'candidaturas' => $vacante->candidaturas_count,
                'aplicada' => $vacantesYaSolicitadas->contains($vacante->id_vacante),
                'guardada' => $guardadasIds->contains($vacante->id_vacante),
            ]);

        return response()->json([
            'perfil' => [
                'nombre' => $usuario->nombre,
                'apellidos' => $usuario->apellidos,
                'email' => $usuario->email,
                'dni' => $alumno->dni,
                'sexo' => $alumno->sexo,
                'curso' => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio' => $alumno->municipio,
                'foto_url' => $this->publicStorageUrl($request, $alumno->foto_url),
                'centro' => $alumno->centro?->nombre ?? '-',
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
                'cv_url' => $this->publicStorageUrl($request, $alumno->cv_url),
                'cv_file_name' => $this->cvFileName($alumno->cv_url),
            ],
            'mis_candidaturas' => $misCandidaturas,
            'vacantes_sugeridas' => $vacantesSugeridas,
            'notificaciones_no_leidas' => Notificacion::where('id_usuario', $usuario->id_usuario)
                ->where('leida', false)->count(),
        ]);
    }

    public function notificaciones(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();

        $notificaciones = Notificacion::where('id_usuario', $usuario->id_usuario)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($n) => [
                'id'      => $n->id_notificacion,
                'mensaje' => $n->mensaje,
                'leida'   => $n->leida,
                'fecha'   => $n->created_at?->format('d/m/Y H:i'),
            ]);

        return response()->json(['notificaciones' => $notificaciones]);
    }

    public function marcarLeidas(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();

        Notificacion::where('id_usuario', $usuario->id_usuario)
            ->where('leida', false)
            ->update(['leida' => true]);

        return response()->json(['message' => 'Notificaciones marcadas como leídas.']);
    }

    public function diario(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $entradas = EntradaDiario::where('id_alumno', $alumno->id_alumno)
            ->orderByDesc('fecha')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($e) => [
                'id'        => $e->id_entrada,
                'titulo'    => $e->titulo,
                'contenido' => $e->contenido,
                'fecha'     => $e->fecha,
                'horas'     => $e->horas,
            ]);

        return response()->json(['entradas' => $entradas]);
    }

    public function crearEntrada(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $data = $request->validate([
            'titulo'    => ['required', 'string', 'max:255'],
            'contenido' => ['required', 'string'],
            'fecha'     => ['required', 'date'],
            'horas'     => ['nullable', 'integer', 'min:1', 'max:24'],
        ]);

        $entrada = EntradaDiario::create([
            'id_alumno' => $alumno->id_alumno,
            'titulo'    => $data['titulo'],
            'contenido' => $data['contenido'],
            'fecha'     => $data['fecha'],
            'horas'     => $data['horas'] ?? null,
        ]);

        return response()->json([
            'message' => 'Entrada creada correctamente.',
            'entrada' => [
                'id'        => $entrada->id_entrada,
                'titulo'    => $entrada->titulo,
                'contenido' => $entrada->contenido,
                'fecha'     => $entrada->fecha,
                'horas'     => $entrada->horas,
            ],
        ], 201);
    }

    public function updateEntrada(Request $request, EntradaDiario $entrada): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        if ($entrada->id_alumno !== $alumno->id_alumno) {
            return response()->json(['message' => 'No puedes editar esta entrada.'], 403);
        }

        $data = $request->validate([
            'titulo'    => ['required', 'string', 'max:255'],
            'contenido' => ['required', 'string'],
            'fecha'     => ['required', 'date'],
            'horas'     => ['nullable', 'integer', 'min:1', 'max:24'],
        ]);

        $entrada->update([
            'titulo'    => $data['titulo'],
            'contenido' => $data['contenido'],
            'fecha'     => $data['fecha'],
            'horas'     => $data['horas'] ?? null,
        ]);

        return response()->json([
            'message' => 'Entrada actualizada correctamente.',
            'entrada' => [
                'id'        => $entrada->id_entrada,
                'titulo'    => $entrada->titulo,
                'contenido' => $entrada->contenido,
                'fecha'     => $entrada->fecha,
                'horas'     => $entrada->horas,
            ],
        ]);
    }

    public function deleteEntrada(Request $request, EntradaDiario $entrada): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        if ($entrada->id_alumno !== $alumno->id_alumno) {
            return response()->json(['message' => 'No puedes eliminar esta entrada.'], 403);
        }

        $entrada->delete();

        return response()->json(['message' => 'Entrada eliminada correctamente.']);
    }

    public function updatePerfil(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno()->with([
            'centro:id_centro,nombre',
            'ciclo:id_ciclo,nombre',
        ])->first();

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $data = $request->validate([
            'nombre'        => ['required', 'string', 'max:255'],
            'apellidos'     => ['required', 'string', 'max:255'],
            'email'         => ['required', 'email', 'max:255', 'unique:usuarios,email,' . $usuario->id_usuario . ',id_usuario'],
            'sexo'          => ['required', 'string', 'in:Masculino,Femenino,Otro,Sin especificar'],
            'curso'         => ['required', 'string', 'max:255'],
            'disponibilidad' => ['required', 'string', 'in:Jornada Completa,Media Jornada Mañana,Media Jornada Tarde,Flexible,Sin especificar'],
            'municipio'     => ['required', 'string', 'max:255'],
        ]);

        $usuario->update([
            'nombre'    => $data['nombre'],
            'apellidos' => $data['apellidos'],
            'email'     => $data['email'],
        ]);

        $alumno->update([
            'sexo'           => $data['sexo'],
            'curso'          => $data['curso'],
            'disponibilidad' => $data['disponibilidad'],
            'municipio'      => $data['municipio'],
        ]);

        return response()->json([
            'message' => 'Perfil actualizado correctamente.',
            'perfil'  => [
                'nombre'        => $usuario->nombre,
                'apellidos'     => $usuario->apellidos,
                'email'         => $usuario->email,
                'dni'           => $alumno->dni,
                'sexo'          => $alumno->sexo,
                'curso'         => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio'     => $alumno->municipio,
                'foto_url'      => $this->publicStorageUrl($request, $alumno->foto_url),
                'centro'        => $alumno->centro?->nombre ?? '-',
                'ciclo'         => $alumno->ciclo?->nombre ?? '-',
                'cv_url'        => $this->publicStorageUrl($request, $alumno->cv_url),
                'cv_file_name'  => $this->cvFileName($alumno->cv_url),
            ],
        ]);
    }

    public function uploadCv(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $request->validate([
            'cv' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
        ]);

        if ($alumno->cv_url) {
            $oldCvPath = parse_url($alumno->cv_url, PHP_URL_PATH) ?: $alumno->cv_url;
            $oldCvPath = ltrim($oldCvPath, '/');

            if (str_starts_with($oldCvPath, 'storage/')) {
                $oldCvPath = substr($oldCvPath, strlen('storage/'));
            }

            if ($oldCvPath !== '' && Storage::disk('public')->exists($oldCvPath)) {
                Storage::disk('public')->delete($oldCvPath);
            }
        }

        $originalName = pathinfo($request->file('cv')->getClientOriginalName(), PATHINFO_FILENAME);
        $safeBaseName = Str::slug($originalName, '-');
        if ($safeBaseName === '') {
            $safeBaseName = 'curriculum';
        }

        $extension = strtolower($request->file('cv')->getClientOriginalExtension() ?: $request->file('cv')->extension());
        $fileName = $safeBaseName . '.' . $extension;
        $directory = 'cvs/alumno_' . $alumno->id_alumno;

        $path = $request->file('cv')->storeAs($directory, $fileName, 'public');
        $url = $this->publicStorageUrl($request, $path);

        $alumno->update(['cv_url' => $url]);

        return response()->json([
            'message' => 'CV subido correctamente.',
            'cv_url'  => $url,
            'cv_file_name' => $this->cvFileName($path),
        ]);
    }

    public function deleteCv(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        if ($alumno->cv_url) {
            $cvPath = parse_url($alumno->cv_url, PHP_URL_PATH) ?: $alumno->cv_url;
            $cvPath = ltrim($cvPath, '/');

            if (str_starts_with($cvPath, 'storage/')) {
                $cvPath = substr($cvPath, strlen('storage/'));
            }

            if ($cvPath !== '' && Storage::disk('public')->exists($cvPath)) {
                Storage::disk('public')->delete($cvPath);
            }
        }

        $alumno->update(['cv_url' => null]);

        return response()->json([
            'message' => 'CV eliminado correctamente.',
            'cv_url'  => null,
            'cv_file_name' => null,
        ]);
    }

    public function uploadFoto(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $request->validate([
            'foto' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $path = $request->file('foto')->store('fotos', 'public');
        $url = $this->publicStorageUrl($request, $path);

        $alumno->update(['foto_url' => $url]);

        return response()->json(['message' => 'Foto actualizada.', 'foto_url' => $url]);
    }

    public function vacantesGuardadas(Request $request): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (!$alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $vacantesYaSolicitadas = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->pluck('id_vacante');

        $guardadas = VacanteGuardada::where('id_alumno', $alumno->id_alumno)
            ->with([
                'vacante:id_vacante,id_empresa,id_ciclo,titulo,descripcion,sector_empresa,centros_colaboradores,municipio,modalidad,modalidad_detalle,dias_presenciales,lugar_practicas,permite_remoto_municipio,curso_objetivo,modulos_relacionados,competencias,tareas_principales,herramientas,objetivos_formativos,requisitos_tecnicos,requisitos_personales,requisitos_adicionales,estado,fecha_publicacion,num_plazas',
                'vacante.empresa:id_empresa,nombre',
                'vacante.ciclo:id_ciclo,nombre',
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($g) => [
                'id'                => $g->vacante->id_vacante,
                'titulo'            => $g->vacante->titulo,
                'empresa'           => $g->vacante->empresa?->nombre ?? '-',
                'empresa_logo_url'  => $g->vacante->empresa?->nombre
                    ? $this->publicStorageUrl($request, 'imagenes/empresas/' . $g->vacante->empresa->nombre . '.png')
                    : null,
                'descripcion'       => $g->vacante->descripcion,
                'sector_empresa'    => $g->vacante->sector_empresa ?? '-',
                'centros_colaboradores' => $g->vacante->centros_colaboradores,
                'ciclo'             => $g->vacante->ciclo?->nombre ?? '-',
                'municipio'         => $g->vacante->municipio,
                'modalidad'         => $g->vacante->modalidad,
                'modalidad_detalle' => $g->vacante->modalidad_detalle,
                'dias_presenciales' => $g->vacante->dias_presenciales,
                'lugar_practicas'   => $g->vacante->lugar_practicas,
                'permite_remoto_municipio' => $g->vacante->permite_remoto_municipio,
                'curso_objetivo'    => $g->vacante->curso_objetivo,
                'modulos_relacionados' => $g->vacante->modulos_relacionados,
                'competencias'      => $g->vacante->competencias,
                'tareas_principales' => $g->vacante->tareas_principales,
                'herramientas'      => $g->vacante->herramientas,
                'objetivos_formativos' => $g->vacante->objetivos_formativos,
                'requisitos_tecnicos' => $g->vacante->requisitos_tecnicos,
                'requisitos_personales' => $g->vacante->requisitos_personales,
                'requisitos_adicionales' => $g->vacante->requisitos_adicionales,
                'estado'            => $g->vacante->estado,
                'fecha_publicacion' => $g->vacante->fecha_publicacion?->format('Y-m-d'),
                'num_plazas'        => $g->vacante->num_plazas,
                'aplicada'          => $vacantesYaSolicitadas->contains($g->vacante->id_vacante),
                'guardada'          => true,
            ]);

        return response()->json(['vacantes' => $guardadas]);
    }

    public function toggleGuardarVacante(Request $request, Vacante $vacante): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (!$alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        $existing = VacanteGuardada::where('id_alumno', $alumno->id_alumno)
            ->where('id_vacante', $vacante->id_vacante)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['guardada' => false]);
        }

        VacanteGuardada::create([
            'id_alumno'  => $alumno->id_alumno,
            'id_vacante' => $vacante->id_vacante,
        ]);

        return response()->json(['guardada' => true]);
    }

    public function applyToVacancy(Request $request, Vacante $vacante): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = $request->user();
        $alumno = $usuario->alumno;

        if (! $alumno) {
            return response()->json(['message' => 'No se ha encontrado el perfil de alumno.'], 403);
        }

        if ($vacante->estado !== 'Abierta') {
            return response()->json(['message' => 'La oferta ya no admite candidaturas.'], 422);
        }

        $existingApplication = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->where('id_vacante', $vacante->id_vacante)
            ->first();

        if ($existingApplication) {
            return response()->json(['message' => 'Ya te has inscrito en esta oferta.'], 409);
        }

        $vacante->load('empresa');
        if ($vacante->empresa) {
            $planService = new PlanService();
            if (!$planService->canCreateCandidatura($vacante->empresa)) {
                return response()->json(['message' => 'La empresa ha alcanzado el límite de candidaturas mensual.'], 403);
            }
        }

        $candidatura = Candidatura::create([
            'id_alumno'      => $alumno->id_alumno,
            'id_vacante'     => $vacante->id_vacante,
            'fecha_solicitud' => now()->toDateString(),
            'estado'         => 'Pendiente',
        ]);

        Notificacion::create([
            'id_usuario' => $usuario->id_usuario,
            'mensaje' => 'Te has inscrito en la vacante "' . ($vacante->titulo ?? 'Sin título') . '". Tu candidatura está pendiente de revisión.',
            'leida' => false,
        ]);

        $candidatura->load([
            'vacante:id_vacante,id_empresa,id_ciclo,titulo,descripcion,sector_empresa,centros_colaboradores,municipio,modalidad,modalidad_detalle,dias_presenciales,lugar_practicas,permite_remoto_municipio,curso_objetivo,modulos_relacionados,competencias,tareas_principales,herramientas,objetivos_formativos,requisitos_tecnicos,requisitos_personales,requisitos_adicionales,estado,fecha_publicacion,num_plazas',
            'vacante.empresa:id_empresa,nombre',
            'vacante.ciclo:id_ciclo,nombre',
        ]);

        $guardada = VacanteGuardada::where('id_alumno', $alumno->id_alumno)
            ->where('id_vacante', $vacante->id_vacante)
            ->exists();

        return response()->json([
            'message' => 'Inscripcion enviada correctamente.',
            'candidatura' => [
                'id'             => $candidatura->id_candidatura,
                'vacante_id'     => $candidatura->id_vacante,
                'estado'         => $candidatura->estado,
                'fecha_solicitud' => $candidatura->fecha_solicitud?->format('Y-m-d'),
                'vacante'        => $candidatura->vacante?->titulo ?? '-',
                'descripcion'    => $candidatura->vacante?->descripcion,
                'empresa'        => $candidatura->vacante?->empresa?->nombre ?? '-',
                'empresa_logo_url' => $candidatura->vacante?->empresa?->nombre
                    ? $this->publicStorageUrl($request, 'imagenes/empresas/' . $candidatura->vacante->empresa->nombre . '.png')
                    : null,
                'sector_empresa' => $candidatura->vacante?->sector_empresa ?? '-',
                'centros_colaboradores' => $candidatura->vacante?->centros_colaboradores,
                'ciclo'          => $candidatura->vacante?->ciclo?->nombre ?? '-',
                'municipio'      => $candidatura->vacante?->municipio ?? '-',
                'modalidad'      => $candidatura->vacante?->modalidad ?? '-',
                'modalidad_detalle' => $candidatura->vacante?->modalidad_detalle,
                'dias_presenciales' => $candidatura->vacante?->dias_presenciales,
                'lugar_practicas' => $candidatura->vacante?->lugar_practicas,
                'permite_remoto_municipio' => $candidatura->vacante?->permite_remoto_municipio,
                'curso_objetivo' => $candidatura->vacante?->curso_objetivo,
                'modulos_relacionados' => $candidatura->vacante?->modulos_relacionados,
                'competencias' => $candidatura->vacante?->competencias,
                'tareas_principales' => $candidatura->vacante?->tareas_principales,
                'herramientas' => $candidatura->vacante?->herramientas,
                'objetivos_formativos' => $candidatura->vacante?->objetivos_formativos,
                'requisitos_tecnicos' => $candidatura->vacante?->requisitos_tecnicos,
                'requisitos_personales' => $candidatura->vacante?->requisitos_personales,
                'requisitos_adicionales' => $candidatura->vacante?->requisitos_adicionales,
                'fecha_publicacion' => $candidatura->vacante?->fecha_publicacion?->format('Y-m-d'),
                'num_plazas' => $candidatura->vacante?->num_plazas,
                'aplicada' => true,
                'guardada' => $guardada,
            ],
        ], 201);
    }
}
