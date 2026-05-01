<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Usuario;
use Illuminate\Support\Facades\Hash;

class UsuarioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear 10 usuarios para centros
        for ($i = 1; $i <= 10; $i++) {
            Usuario::create([
                'nombre' => 'Centro Usuario ' . $i,
                'apellidos' => 'Apellido ' . $i,
                'email' => 'centro.usuario' . $i . '@example.com',
                'password' => Hash::make('password'),
                'rol' => 'centro'
            ]);
        }

        // Crear 10 usuarios para empresas
        for ($i = 1; $i <= 10; $i++) {
            Usuario::create([
                'nombre' => 'Empresa Usuario ' . $i,
                'apellidos' => 'Apellido ' . (10 + $i),
                'email' => 'empresa.usuario' . $i . '@example.com',
                'password' => Hash::make('password'),
                'rol' => 'empresa'
            ]);
        }

        // Crear 10 usuarios para alumnos
        for ($i = 1; $i <= 10; $i++) {
            Usuario::create([
                'nombre' => 'Alumno Usuario ' . $i,
                'apellidos' => 'García López ' . $i,
                'email' => 'alumno' . $i . '@example.com',
                'password' => Hash::make('password'),
                'rol' => 'alumno'
            ]);
        }
    }
}
