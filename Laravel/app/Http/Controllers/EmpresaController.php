<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Candidatura;
use App\Models\Vacante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmpresaController extends Controller
{
    /**
     * Devuelve los datos del dashboard para la empresa autenticada:
     * - Sus vacantes activas con ciclo y número de candidaturas
     * - Candidaturas recientes en sus vacantes
     * - Candidatos recomendados (últimos alumnos registrados)
     */
    public function dashboard(): JsonResponse
    {
        /** @var \App\Models\Usuario $usuario */
        $usuario = auth()->user();
        $empresa = $usuario->empresa;

        if (!$empresa) {
            return response()->json(['error' => 'No empresa record found for this user.'], 403);
        }

        // Vacantes de la empresa con ciclo relacionado y contador de candidaturas
        $vacantes = Vacante::where('id_empresa', $empresa->id_empresa)
            ->with([
                'ciclo:id_ciclo,nombre',
                'candidaturas' => fn($query) => $query
                    ->with('alumno.usuario:id_usuario,nombre')
                    ->orderByDesc('created_at'),
            ])
            ->withCount('candidaturas')
            ->orderByDesc('fecha_publicacion')
            ->get()
            ->map(fn($v) => [
                'id'           => $v->id_vacante,
                'titulo'       => $v->titulo,
                'municipio'    => $v->municipio,
                'modalidad'    => $v->modalidad,
                'estado'       => $v->estado,
                'ciclo'        => $v->ciclo?->nombre ?? '-',
                'num_plazas'   => $v->num_plazas,
                'candidaturas' => $v->candidaturas_count,
                'inscritos'    => $v->candidaturas
                    ->take(10)
                    ->map(fn($candidatura) => [
                        'id' => $candidatura->id_candidatura,
                        'nombre' => $candidatura->alumno?->usuario?->nombre ?? 'Alumno',
                        'estado' => $candidatura->estado,
                        'fecha' => $candidatura->created_at?->diffForHumans() ?? '-',
                    ])
                    ->values(),
            ]);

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

        return response()->json([
            'vacantes'              => $vacantes,
            'candidaturas_recientes' => $candidaturasRecientes,
            'candidatos_recomendados' => $candidatos,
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

        $candidatura->load('vacante:id_vacante,id_empresa');

        if (! $candidatura->vacante || $candidatura->vacante->id_empresa !== $empresa->id_empresa) {
            return response()->json(['message' => 'No puedes gestionar esta candidatura.'], 403);
        }

        $candidatura->update([
            'estado' => $data['estado'],
        ]);

        return response()->json([
            'message' => 'Estado de la candidatura actualizado.',
            'candidatura' => [
                'id' => $candidatura->id_candidatura,
                'estado' => $candidatura->estado,
            ],
        ]);
    }
}
