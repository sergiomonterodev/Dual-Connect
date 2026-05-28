<?php

namespace App\Http\Controllers;

use App\Models\Centro;
use App\Models\Vacante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ExploradorController extends Controller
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
            'empresa_logo_url' => $v->empresa?->nombre
                ? $this->publicStorageUrl($request, 'imagenes/empresas/' . $v->empresa->nombre . '.png')
                : null,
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

    public function directorio(Request $request): JsonResponse
    {
        $centrosBase = Centro::with([
            'convenios' => fn($q) => $q->where('estado', 'Activo')
                ->with('empresa:id_empresa,nombre,sector,municipio'),
            'alumnos' => fn($q) => $q->with('ciclo:id_ciclo,nombre'),
        ])
            ->orderBy('nombre')
            ->get();

        $centros = $centrosBase
            ->map(function ($centro) use ($request) {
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
                    'logo_url' => $this->publicStorageUrl($request, $this->resolveCentroPhotoPath($centro)),
                    'municipio' => $centro->municipio,
                    'codigo' => $centro->codigo_centro,
                    'ciclos' => $ciclos,
                    'empresas' => $empresas,
                ];
            });

        $empresas = $centrosBase
            ->flatMap(function ($centro) {
                $ciclosCentro = $centro->alumnos
                    ->pluck('ciclo.nombre')
                    ->filter()
                    ->unique()
                    ->values()
                    ->all();

                return $centro->convenios
                    ->filter(fn($convenio) => $convenio->empresa !== null)
                    ->map(fn($convenio) => [
                        'id' => $convenio->empresa->id_empresa,
                        'nombre' => $convenio->empresa->nombre,
                        'sector' => $convenio->empresa->sector,
                        'municipio' => $convenio->empresa->municipio,
                        'centro' => $centro->nombre,
                        'ciclos' => $ciclosCentro,
                    ]);
            })
            ->groupBy('id')
            ->map(function ($items) use ($request) {
                $first = $items->first();

                return [
                    'id' => $first['id'],
                    'nombre' => $first['nombre'],
                    'sector' => $first['sector'],
                    'municipio' => $first['municipio'],
                    'logo_url' => $this->publicStorageUrl($request, 'imagenes/empresas/' . $first['nombre'] . '.png'),
                    'centros' => $items->pluck('centro')->unique()->values(),
                    'ciclos' => $items->flatMap(fn($item) => $item['ciclos'])->unique()->values(),
                ];
            })
            ->sortBy('nombre', SORT_NATURAL | SORT_FLAG_CASE)
            ->values();

        return response()->json([
            'centros' => $centros,
            'empresas' => $empresas,
        ]);
    }
}
