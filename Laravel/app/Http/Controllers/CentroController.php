<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Candidatura;
use Illuminate\Http\JsonResponse;

class CentroController extends Controller
{
    /**
     * Devuelve métricas y alumnos del centro autenticado.
     */
    public function dashboard(): JsonResponse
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
            ->limit(8)
            ->get()
            ->map(fn($alumno) => [
                'id' => $alumno->id_alumno,
                'nombre' => trim(($alumno->usuario?->nombre ?? '') . ' ' . ($alumno->usuario?->apellidos ?? '')),
                'email' => $alumno->usuario?->email,
                'ciclo' => $alumno->ciclo?->nombre ?? '-',
                'curso' => $alumno->curso,
                'disponibilidad' => $alumno->disponibilidad,
            ]);

        $candidaturasTotales = Candidatura::whereIn('id_alumno', $alumnoIds)->count();
        $alumnosConCandidaturas = Candidatura::whereIn('id_alumno', $alumnoIds)
            ->distinct('id_alumno')
            ->count('id_alumno');

        return response()->json([
            'resumen' => [
                'nombre' => $centro->nombre,
                'codigo' => $centro->codigo_centro,
                'municipio' => $centro->municipio,
                'alumnos_totales' => $alumnoIds->count(),
                'alumnos_con_candidaturas' => $alumnosConCandidaturas,
                'candidaturas_totales' => $candidaturasTotales,
            ],
            'alumnos_recientes' => $alumnosRecientes,
        ]);
    }
}