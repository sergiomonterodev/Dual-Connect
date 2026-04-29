<?php

namespace App\Http\Controllers;

use App\Models\Candidatura;
use App\Models\Vacante;
use Illuminate\Http\JsonResponse;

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

        $vacantesSugeridas = Vacante::where('id_ciclo', $alumno->id_ciclo)
            ->whereNotIn('id_vacante', $vacantesYaSolicitadas)
            ->with([
                'empresa:id_empresa,nombre',
            ])
            ->withCount('candidaturas')
            ->orderByDesc('fecha_publicacion')
            ->limit(8)
            ->get()
            ->map(fn($vacante) => [
                'id' => $vacante->id_vacante,
                'titulo' => $vacante->titulo,
                'empresa' => $vacante->empresa?->nombre ?? '-',
                'municipio' => $vacante->municipio,
                'modalidad' => $vacante->modalidad,
                'estado' => $vacante->estado,
                'candidaturas' => $vacante->candidaturas_count,
            ]);

        return response()->json([
            'perfil' => [
                'dni' => $alumno->dni,
                'curso' => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
                'municipio' => $alumno->municipio,
                'centro' => $alumno->centro?->nombre ?? '-',
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
            ],
            'mis_candidaturas' => $misCandidaturas,
            'vacantes_sugeridas' => $vacantesSugeridas,
        ]);
    }
}