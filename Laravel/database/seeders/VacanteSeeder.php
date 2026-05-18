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
        $empresas = Empresa::orderBy('id_empresa')->get();
        $ciclos = Ciclo::limit(10)->get();
        $modalidades = ['Presencial', 'Remoto', 'Híbrido'];
        $cursos = ['1º', '2º', 'Ambos'];

        $ofertaActiva = [
            'titulo' => 'Practicas activas en desarrollo de software',
            'descripcion' => 'Te incorporarás al equipo tecnico para desarrollar funcionalidades, resolver incidencias y participar en revisiones de codigo con mentoria diaria.',
            'modulos_relacionados' => 'Programacion, Bases de Datos, Entornos de Desarrollo',
            'competencias' => 'Desarrollo full stack, trabajo colaborativo y buenas practicas de codigo',
            'tareas_principales' => 'Desarrollar endpoints, crear componentes UI y documentar avances',
            'herramientas' => 'Laravel, React, MySQL, Git',
            'objetivos_formativos' => 'Aplicar conocimientos de desarrollo en un entorno profesional real',
            'requisitos_tecnicos' => 'Bases de PHP, JavaScript y SQL',
        ];

        $ofertaCerrada = [
            'titulo' => 'Practicas cerradas en automatizacion y datos',
            'descripcion' => 'Oferta ya finalizada orientada a analisis de datos, automatizacion de procesos y mejora continua en operaciones tecnicas.',
            'modulos_relacionados' => 'Acceso a Datos, Programacion, Proyecto',
            'competencias' => 'Analitica, automatizacion y resolucion de problemas',
            'tareas_principales' => 'Preparar datasets, automatizar tareas y elaborar reportes de seguimiento',
            'herramientas' => 'Python, SQL, Power BI, Git',
            'objetivos_formativos' => 'Desarrollar autonomia tecnica y capacidad de analisis aplicada',
            'requisitos_tecnicos' => 'Conocimientos basicos de programacion y manejo de datos',
        ];

        if ($empresas->isEmpty() || $ciclos->isEmpty()) {
            return;
        }

        foreach ($empresas as $index => $empresa) {
            $ciclo = $ciclos[$index % $ciclos->count()];

            Vacante::create([
                'id_empresa' => $empresa->id_empresa,
                'id_ciclo' => $ciclo->id_ciclo,
                'curso_objetivo' => $cursos[array_rand($cursos)],
                'titulo' => $ofertaActiva['titulo'] . ' - ' . $empresa->nombre,
                'sector_empresa' => $empresa->sector,
                'centros_colaboradores' => 'IES '.$empresa->municipio.' Norte, IES '.$empresa->municipio.' Centro',
                'descripcion' => $ofertaActiva['descripcion'],
                'modulos_relacionados' => $ofertaActiva['modulos_relacionados'],
                'competencias' => $ofertaActiva['competencias'],
                'tareas_principales' => $ofertaActiva['tareas_principales'],
                'herramientas' => $ofertaActiva['herramientas'],
                'objetivos_formativos' => $ofertaActiva['objetivos_formativos'],
                'requisitos_tecnicos' => $ofertaActiva['requisitos_tecnicos'],
                'requisitos_personales' => 'Responsabilidad, comunicacion efectiva, trabajo en equipo y autonomia',
                'requisitos_adicionales' => 'No se requiere carnet ni idioma extra salvo vacantes concretas',
                'modalidad' => $modalidades[array_rand($modalidades)],
                'modalidad_detalle' => 'Oferta activa con tutorizacion continua y seguimiento semanal.',
                'dias_presenciales' => 'Lunes, miercoles y jueves',
                'lugar_practicas' => 'Oficina principal '.$empresa->municipio.', '.$empresa->direccion,
                'permite_remoto_municipio' => true,
                'municipio' => $empresa->municipio,
                'num_plazas' => rand(2, 4),
                'fecha_publicacion' => Carbon::now()->subDays(rand(1, 20))->toDateString(),
                'estado' => 'Abierta'
            ]);

            Vacante::create([
                'id_empresa' => $empresa->id_empresa,
                'id_ciclo' => $ciclo->id_ciclo,
                'curso_objetivo' => $cursos[array_rand($cursos)],
                'titulo' => $ofertaCerrada['titulo'] . ' - ' . $empresa->nombre,
                'sector_empresa' => $empresa->sector,
                'centros_colaboradores' => 'IES '.$empresa->municipio.' Norte, IES '.$empresa->municipio.' Centro',
                'descripcion' => $ofertaCerrada['descripcion'],
                'modulos_relacionados' => $ofertaCerrada['modulos_relacionados'],
                'competencias' => $ofertaCerrada['competencias'],
                'tareas_principales' => $ofertaCerrada['tareas_principales'],
                'herramientas' => $ofertaCerrada['herramientas'],
                'objetivos_formativos' => $ofertaCerrada['objetivos_formativos'],
                'requisitos_tecnicos' => $ofertaCerrada['requisitos_tecnicos'],
                'requisitos_personales' => 'Responsabilidad, comunicacion efectiva, trabajo en equipo y autonomia',
                'requisitos_adicionales' => 'No se requiere carnet ni idioma extra salvo vacantes concretas',
                'modalidad' => $modalidades[array_rand($modalidades)],
                'modalidad_detalle' => 'Oferta cerrada tras finalizar el periodo de candidaturas y seleccion.',
                'dias_presenciales' => null,
                'lugar_practicas' => 'Oficina principal '.$empresa->municipio.', '.$empresa->direccion,
                'permite_remoto_municipio' => true,
                'municipio' => $empresa->municipio,
                'num_plazas' => rand(1, 3),
                'fecha_publicacion' => Carbon::now()->subDays(rand(35, 80))->toDateString(),
                'estado' => 'Cerrada'
            ]);
        }
    }
}
