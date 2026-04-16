<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Vacante;
use App\Models\Empresa;
use App\Models\Ciclo;
use Carbon\Carbon;

class VacanteSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $empresas = Empresa::limit(10)->get();
        $ciclos = Ciclo::limit(10)->get();
        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante'];
        $modalidades = ['Presencial', 'Remoto', 'Híbrido'];
        $estados = ['Abierta', 'Cerrada', 'En proceso'];

        $descripciones = [
            'Buscamos desarrollador web con experiencia en Laravel y React.',
            'Oportunidad para trabajar en proyectos internacionales de software.',
            'Empresa de consultoría busca analistas de sistemas.',
            'Puesto de administrativo/a en área de logística.',
            'Se necesita especialista en data analytics.',
            'Desarrollador backend para startup tecnológica.',
            'Gestor de proyectos con experiencia en metodología ágil.',
            'Especialista en ciberseguridad para empresa multinacional.',
            'Técnico de mantenimiento para infraestructuras IT.',
            'Coordinador de calidad en producción'
        ];

        for ($i = 0; $i < 10; $i++) {
            Vacante::create([
                'id_empresa' => $empresas[$i]->id_empresa,
                'id_ciclo' => $ciclos[$i]->id_ciclo,
                'titulo' => 'Puesto ' . ($i + 1),
                'descripcion' => $descripciones[$i],
                'modalidad' => $modalidades[array_rand($modalidades)],
                'municipio' => $municipios[$i],
                'num_plazas' => rand(1, 5),
                'fecha_publicacion' => Carbon::now()->subDays(rand(1, 30)),
                'estado' => $estados[array_rand($estados)]
            ]);
        }
    }
}
