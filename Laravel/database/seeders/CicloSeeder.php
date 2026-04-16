<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Ciclo;

class CicloSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ciclos = [
            ['nombre' => 'Técnico Superior en Desarrollo de Aplicaciones Web', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Administración de Sistemas Informáticos', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico en Software', 'familia_profesional' => 'Informática', 'grado' => 'Medio'],
            ['nombre' => 'Técnico Superior en Administración de Empresas', 'familia_profesional' => 'Administración', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Gestión Comercial y Marketing', 'familia_profesional' => 'Administración', 'grado' => 'Superior'],
            ['nombre' => 'Técnico en Operaciones de Laboratorio', 'familia_profesional' => 'Química', 'grado' => 'Medio'],
            ['nombre' => 'Técnico Superior en Análisis y Control de Calidad', 'familia_profesional' => 'Química', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Dirección de Cocina', 'familia_profesional' => 'Hostelería', 'grado' => 'Superior'],
            ['nombre' => 'Técnico en Gestión de Alojamiento', 'familia_profesional' => 'Hostelería', 'grado' => 'Medio']
        ];

        foreach ($ciclos as $ciclo) {
            Ciclo::create($ciclo);
        }
    }
}
