<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Ejecutar seeders en orden (respetar foreign keys)
        $this->call([
            UsuarioSeeder::class,
            CicloSeeder::class,
            CentroSeeder::class,
            EmpresaSeeder::class,
            AlumnoSeeder::class,
            EntradaDiarioSeeder::class,
            VacanteSeeder::class,
            CandidaturaSeeder::class,
            NotificacionSeeder::class,
            ConvenioSeeder::class,
            EstadisticasEmpresaSeeder::class,
        ]);
    }
}
