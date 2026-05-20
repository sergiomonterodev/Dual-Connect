<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Usuario;
use Illuminate\Support\Facades\Hash;

class UsuarioSeeder extends Seeder
{
    private const EMPRESAS = [
        ['nombre' => 'ByteNova', 'email' => 'empresa.bytenova@example.com'],
        ['nombre' => 'Dataryx Technologies', 'email' => 'empresa.dataryx@example.com'],
        ['nombre' => 'Infralink AI', 'email' => 'empresa.infralink@example.com'],
        ['nombre' => 'NeuroStack', 'email' => 'empresa.neurostack@example.com'],
        ['nombre' => 'Nexora Systems', 'email' => 'empresa.nexora@example.com'],
        ['nombre' => 'PixelForge', 'email' => 'empresa.pixelforge@example.com'],
        ['nombre' => 'Quantum Loop', 'email' => 'empresa.quantumloop@example.com'],
        ['nombre' => 'Synaptech', 'email' => 'empresa.synaptech@example.com'],
    ];

    private const ALUMNOS = [
        ['nombre' => 'Alejandro', 'apellidos' => 'Martinez Ruiz', 'sexo' => 'Hombre'],
        ['nombre' => 'Daniel', 'apellidos' => 'Sanchez Lopez', 'sexo' => 'Hombre'],
        ['nombre' => 'Pablo', 'apellidos' => 'Fernandez Diaz', 'sexo' => 'Hombre'],
        ['nombre' => 'Javier', 'apellidos' => 'Gomez Romero', 'sexo' => 'Hombre'],
        ['nombre' => 'Alvaro', 'apellidos' => 'Navarro Torres', 'sexo' => 'Hombre'],
        ['nombre' => 'Sergio', 'apellidos' => 'Moreno Gil', 'sexo' => 'Hombre'],
        ['nombre' => 'Adrian', 'apellidos' => 'Castro Vega', 'sexo' => 'Hombre'],
        ['nombre' => 'Hugo', 'apellidos' => 'Ortega Leon', 'sexo' => 'Hombre'],
        ['nombre' => 'Mario', 'apellidos' => 'Rubio Herrera', 'sexo' => 'Hombre'],
        ['nombre' => 'Diego', 'apellidos' => 'Molina Santos', 'sexo' => 'Hombre'],
        ['nombre' => 'Lucia', 'apellidos' => 'Garcia Martin', 'sexo' => 'Mujer'],
        ['nombre' => 'Paula', 'apellidos' => 'Jimenez Cruz', 'sexo' => 'Mujer'],
        ['nombre' => 'Marta', 'apellidos' => 'Lopez Navarro', 'sexo' => 'Mujer'],
        ['nombre' => 'Elena', 'apellidos' => 'Ruiz Prieto', 'sexo' => 'Mujer'],
        ['nombre' => 'Sara', 'apellidos' => 'Martin Sanz', 'sexo' => 'Mujer'],
        ['nombre' => 'Andrea', 'apellidos' => 'Torres Cano', 'sexo' => 'Mujer'],
        ['nombre' => 'Claudia', 'apellidos' => 'Mendez Serrano', 'sexo' => 'Mujer'],
        ['nombre' => 'Natalia', 'apellidos' => 'Vidal Flores', 'sexo' => 'Mujer'],
        ['nombre' => 'Irene', 'apellidos' => 'Reyes Calvo', 'sexo' => 'Mujer'],
        ['nombre' => 'Alba', 'apellidos' => 'Dominguez Rojas', 'sexo' => 'Mujer'],
    ];

    public function run(): void
    {
        Usuario::firstOrCreate(
            ['email' => 'admin@example.com'],
            ['nombre' => 'Admin', 'apellidos' => 'Sistema', 'password' => Hash::make('password'), 'rol' => 'admin']
        );

        for ($i = 1; $i <= 10; $i++) {
            Usuario::firstOrCreate(
                ['email' => 'centro.usuario' . $i . '@example.com'],
                ['nombre' => 'Centro Usuario ' . $i, 'apellidos' => 'Apellido ' . $i, 'password' => Hash::make('password'), 'rol' => 'centro']
            );
        }

        foreach (self::EMPRESAS as $empresa) {
            Usuario::firstOrCreate(
                ['email' => $empresa['email']],
                ['nombre' => $empresa['nombre'], 'apellidos' => 'Empresa', 'password' => Hash::make('password'), 'rol' => 'empresa']
            );
        }

        foreach (self::ALUMNOS as $index => $alumno) {
            Usuario::firstOrCreate(
                ['email' => 'alumno' . ($index + 1) . '@example.com'],
                ['nombre' => $alumno['nombre'], 'apellidos' => $alumno['apellidos'], 'password' => Hash::make('password'), 'rol' => 'alumno']
            );
        }
    }
}
