<?php

namespace App\Http\Controllers;

use App\Models\Ciclo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    private function checkAdmin(): ?JsonResponse
    {
        if (auth()->user()->rol !== 'admin') {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }
        return null;
    }

    public function ciclos(): JsonResponse
    {
        $check = $this->checkAdmin();
        if ($check) return $check;

        return response()->json([
            'ciclos' => Ciclo::orderBy('nombre')->get(['id_ciclo', 'nombre', 'activo']),
        ]);
    }

    public function createCiclo(Request $request): JsonResponse
    {
        $check = $this->checkAdmin();
        if ($check) return $check;

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:255', 'unique:ciclos,nombre'],
        ]);

        $ciclo = Ciclo::create(['nombre' => $data['nombre'], 'activo' => true]);

        return response()->json(['ciclo' => $ciclo], 201);
    }

    public function updateCiclo(Request $request, Ciclo $ciclo): JsonResponse
    {
        $check = $this->checkAdmin();
        if ($check) return $check;

        $data = $request->validate([
            'nombre' => ['sometimes', 'string', 'max:255', 'unique:ciclos,nombre,' . $ciclo->id_ciclo . ',id_ciclo'],
            'activo' => ['sometimes', 'boolean'],
        ]);

        $ciclo->update($data);

        return response()->json(['ciclo' => $ciclo]);
    }
}
