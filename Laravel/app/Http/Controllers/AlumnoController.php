<?php

namespace App\Http\Controllers;

use App\Models\Candidatura;
use App\Models\Vacante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AlumnoController extends Controller
{
    /**
     * Devuelve datos del dashboard para el alumno autenticado.
     */
    public function dashboard(): JsonResponse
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

        $misCandidaturas = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->with([
                'vacante:id_vacante,id_empresa,id_ciclo,titulo,modalidad,municipio,estado,fecha_publicacion',
                'vacante.empresa:id_empresa,nombre',
                'vacante.ciclo:id_ciclo,nombre',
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
                'empresa' => $candidatura->vacante?->empresa?->nombre ?? '-',
                'ciclo' => $candidatura->vacante?->ciclo?->nombre ?? '-',
                'municipio' => $candidatura->vacante?->municipio ?? '-',
                'modalidad' => $candidatura->vacante?->modalidad ?? '-',
            ]);

        $vacantesYaSolicitadas = Candidatura::where('id_alumno', $alumno->id_alumno)
            ->pluck('id_vacante');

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
            ]);

        return response()->json([
            'perfil' => [
                'nombre' => $usuario->nombre,
                'apellidos' => $usuario->apellidos,
                'email' => $usuario->email,
                'dni' => $alumno->dni,
                'curso' => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio' => $alumno->municipio,
                'centro' => $alumno->centro?->nombre ?? '-',
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
                'cv_url' => $alumno->cv_url,
            ],
            'mis_candidaturas' => $misCandidaturas,
            'vacantes_sugeridas' => $vacantesSugeridas,
        ]);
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
                'curso'         => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio'     => $alumno->municipio,
                'centro'        => $alumno->centro?->nombre ?? '-',
                'ciclo'         => $alumno->ciclo?->nombre ?? '-',
                'cv_url'        => $alumno->cv_url,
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

        $path = $request->file('cv')->store('cvs', 'public');
        $url = asset('storage/' . $path);

        $alumno->update(['cv_url' => $url]);

        return response()->json([
            'message' => 'CV subido correctamente.',
            'cv_url'  => $url,
        ]);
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

        $candidatura = Candidatura::create([
            'id_alumno'      => $alumno->id_alumno,
            'id_vacante'     => $vacante->id_vacante,
            'fecha_solicitud' => now()->toDateString(),
            'estado'         => 'Pendiente',
        ]);

        $candidatura->load([
            'vacante:id_vacante,id_empresa,id_ciclo,titulo,modalidad,municipio,estado,fecha_publicacion',
            'vacante.empresa:id_empresa,nombre',
            'vacante.ciclo:id_ciclo,nombre',
        ]);

        return response()->json([
            'message' => 'Inscripcion enviada correctamente.',
            'candidatura' => [
                'id'             => $candidatura->id_candidatura,
                'vacante_id'     => $candidatura->id_vacante,
                'estado'         => $candidatura->estado,
                'fecha_solicitud' => $candidatura->fecha_solicitud?->format('Y-m-d'),
                'vacante'        => $candidatura->vacante?->titulo ?? '-',
                'empresa'        => $candidatura->vacante?->empresa?->nombre ?? '-',
                'ciclo'          => $candidatura->vacante?->ciclo?->nombre ?? '-',
                'municipio'      => $candidatura->vacante?->municipio ?? '-',
                'modalidad'      => $candidatura->vacante?->modalidad ?? '-',
            ],
        ], 201);
    }
}
