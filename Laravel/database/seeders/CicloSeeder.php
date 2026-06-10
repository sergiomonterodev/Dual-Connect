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
            ['nombre' => 'Técnico Superior en Administración de Sistemas Informáticos en Red', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico en Sistemas Microinformáticos y Redes', 'familia_profesional' => 'Informática', 'grado' => 'Medio'],
            ['nombre' => 'Técnico Superior en Ciberseguridad en Entornos de las Tecnologías de la Información', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Inteligencia Artificial y Big Data', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Desarrollo de Videojuegos y Realidad Virtual', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico en Comercialización de Productos Informáticos', 'familia_profesional' => 'Informática', 'grado' => 'Medio'],
            ['nombre' => 'Técnico Superior en Cloud Computing y DevOps', 'familia_profesional' => 'Informática', 'grado' => 'Superior'],
            ['nombre' => 'Técnico Superior en Analítica de Datos y Software Empresarial', 'familia_profesional' => 'Informática', 'grado' => 'Superior']
        ];

        foreach ($ciclos as $ciclo) {
            Ciclo::create($ciclo);
        }
    }
}
