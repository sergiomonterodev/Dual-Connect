<?php

namespace App\Http\Controllers;

use App\Models\Centro;
use App\Models\Vacante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExploradorController extends Controller
{
    public function vacantes(Request $request): JsonResponse
    {
        $query = Vacante::query()
            ->where('estado', 'Abierta')
            ->with([
                'empresa:id_empresa,nombre,sector',
                'ciclo:id_ciclo,nombre',
            ])
            ->orderByDesc('fecha_publicacion')
            ->limit(30);

        if ($request->filled('ciclo')) {
            $query->whereHas('ciclo', fn($q) => $q->where('nombre', $request->ciclo));
        }

        if ($request->filled('modalidad')) {
            $query->where('modalidad', $request->modalidad);
        }

        if ($request->filled('municipio')) {
            $query->where('municipio', $request->municipio);
        }

        $vacantes = $query->get()->map(fn($v) => [
            'id' => $v->id_vacante,
            'titulo' => $v->titulo,
            'empresa' => $v->empresa?->nombre ?? '-',
            'sector' => $v->empresa?->sector ?? '-',
            'ciclo' => $v->ciclo?->nombre ?? '-',
            'municipio' => $v->municipio,
            'modalidad' => $v->modalidad,
            'num_plazas' => $v->num_plazas,
            'fecha_publicacion' => $v->fecha_publicacion?->format('Y-m-d'),
            'descripcion' => $v->descripcion,
        ]);

        return response()->json(['vacantes' => $vacantes]);
    }

    public function directorio(): JsonResponse
    {
        $centros = Centro::with([
            'convenios' => fn($q) => $q->where('estado', 'Activo')
                ->with('empresa:id_empresa,nombre,sector,municipio'),
            'alumnos' => fn($q) => $q->with('ciclo:id_ciclo,nombre'),
        ])
            ->orderBy('nombre')
            ->get()
            ->map(function ($centro) {
                $ciclos = $centro->alumnos
                    ->pluck('ciclo.nombre')
                    ->filter()
                    ->unique()
                    ->values();

                $empresas = $centro->convenios->map(fn($c) => [
                    'nombre' => $c->empresa?->nombre ?? '-',
                    'sector' => $c->empresa?->sector ?? '-',
                    'municipio' => $c->empresa?->municipio ?? '-',
                ])->values();

                return [
                    'id' => $centro->id_centro,
                    'nombre' => $centro->nombre,
                    'municipio' => $centro->municipio,
                    'codigo' => $centro->codigo_centro,
                    'ciclos' => $ciclos,
                    'empresas' => $empresas,
                ];
            });

        return response()->json(['centros' => $centros]);
    }
}
