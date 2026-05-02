<?php

namespace App\Http\Controllers;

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
}
