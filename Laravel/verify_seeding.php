<?php

require_once 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Usuario;
use App\Models\Ciclo;
use App\Models\Centro;
use App\Models\Empresa;
use App\Models\Alumno;
use App\Models\Vacante;
use App\Models\Candidatura;

echo "\n=== VERIFICACIÓN DE DATOS SEMINADOS ===\n\n";

$tables = [
    'Usuarios' => Usuario::class,
    'Ciclos' => Ciclo::class,
    'Centros' => Centro::class,
    'Empresas' => Empresa::class,
    'Alumnos' => Alumno::class,
    'Vacantes' => Vacante::class,
    'Candidaturas' => Candidatura::class,
];

foreach ($tables as $name => $model) {
    $count = $model::count();
    echo "✓ $name: $count registros\n";
}

echo "\n=== EJEMPLOS DE DATOS ===\n\n";

echo "Primer Usuario:\n";
$usuario = Usuario::first();
echo print_r($usuario->toArray(), true);

echo "\nPrimer Centro con relaciones:\n";
$centro = Centro::with('usuario')->first();
echo "Centro: {$centro->nombre}\n";
echo "Usuario: {$centro->usuario->nombre}\n";

echo "\nPrimer Alumno con relaciones:\n";
$alumno = Alumno::with(['usuario', 'centro', 'ciclo'])->first();
echo "Alumno: {$alumno->usuario->nombre}\n";
echo "Centro: {$alumno->centro->nombre}\n";
echo "Ciclo: {$alumno->ciclo->nombre}\n";

echo "\nPrimer Vacante con relaciones:\n";
$vacante = Vacante::with(['empresa', 'ciclo'])->first();
echo "Vacante: {$vacante->titulo}\n";
echo "Empresa: {$vacante->empresa->nombre}\n";
echo "Ciclo: {$vacante->ciclo->nombre}\n";

echo "\n";
