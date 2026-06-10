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

        $vacantesAbiertas = [
            [
                'titulo' => 'Practicas activas en desarrollo de software',
                'descripcion' => 'Te incorporarás al equipo tecnico para desarrollar funcionalidades, resolver incidencias y participar en revisiones de codigo con mentoria diaria.',
                'modulos_relacionados' => 'Programacion, Bases de Datos, Entornos de Desarrollo',
                'competencias' => 'Desarrollo full stack, trabajo colaborativo y buenas practicas de codigo',
                'tareas_principales' => 'Desarrollar endpoints, crear componentes UI y documentar avances',
                'herramientas' => 'Laravel, React, MySQL, Git',
                'objetivos_formativos' => 'Aplicar conocimientos de desarrollo en un entorno profesional real',
                'requisitos_tecnicos' => 'Bases de PHP, JavaScript y SQL',
                'modalidad_detalle' => 'Oferta activa con tutorizacion continua y seguimiento semanal.',
                'dias_presenciales' => 'Lunes, miercoles y jueves',
                'num_plazas' => [2, 4],
                'fecha_min' => 1,
                'fecha_max' => 20,
            ],
            [
                'titulo' => 'Practicas activas en analisis de datos',
                'descripcion' => 'Participaras en la preparacion de datos, dashboards y tareas de control de calidad de informacion.',
                'modulos_relacionados' => 'Acceso a Datos, Big Data, Proyecto',
                'competencias' => 'Analitica, visualizacion y pensamiento critico',
                'tareas_principales' => 'Construir consultas, limpiar datos y apoyar en informes',
                'herramientas' => 'SQL, Power BI, Python, Git',
                'objetivos_formativos' => 'Comprender el ciclo de vida del dato en un entorno profesional',
                'requisitos_tecnicos' => 'SQL basico y nociones de analisis de datos',
                'modalidad_detalle' => 'Oferta activa enfocada en reporting y tratamiento de datos.',
                'dias_presenciales' => 'Martes, jueves y viernes',
                'num_plazas' => [1, 3],
                'fecha_min' => 3,
                'fecha_max' => 24,
            ],
            [
                'titulo' => 'Practicas activas en soporte tecnico y sistemas',
                'descripcion' => 'Daras apoyo al equipo de sistemas en incidencias, despliegues y mantenimiento de servicios internos.',
                'modulos_relacionados' => 'Sistemas Operativos, Redes, Servicios en Red',
                'competencias' => 'Resolucion de problemas, soporte y administracion de sistemas',
                'tareas_principales' => 'Atender tickets, documentar soluciones y monitorizar servicios',
                'herramientas' => 'Linux, Bash, Docker, Git',
                'objetivos_formativos' => 'Adquirir experiencia real en soporte de infraestructura',
                'requisitos_tecnicos' => 'Nociones de sistemas y redes',
                'modalidad_detalle' => 'Oferta activa con seguimiento tecnico semanal.',
                'dias_presenciales' => 'Lunes, martes y jueves',
                'num_plazas' => [1, 2],
                'fecha_min' => 2,
                'fecha_max' => 18,
            ],
        ];

        $vacantesCerradas = [
            [
                'titulo' => 'Practicas cerradas en automatizacion y datos',
                'descripcion' => 'Oferta ya finalizada orientada a analisis de datos, automatizacion de procesos y mejora continua en operaciones tecnicas.',
                'modulos_relacionados' => 'Acceso a Datos, Programacion, Proyecto',
                'competencias' => 'Analitica, automatizacion y resolucion de problemas',
                'tareas_principales' => 'Preparar datasets, automatizar tareas y elaborar reportes de seguimiento',
                'herramientas' => 'Python, SQL, Power BI, Git',
                'objetivos_formativos' => 'Desarrollar autonomia tecnica y capacidad de analisis aplicada',
                'requisitos_tecnicos' => 'Conocimientos basicos de programacion y manejo de datos',
                'modalidad_detalle' => 'Oferta cerrada tras finalizar el periodo de candidaturas y seleccion.',
                'dias_presenciales' => null,
                'num_plazas' => [1, 3],
                'fecha_min' => 35,
                'fecha_max' => 80,
            ],
            [
                'titulo' => 'Practicas cerradas en desarrollo frontend',
                'descripcion' => 'Proceso finalizado para tareas de interfaz, maquetacion y mejora de experiencia de usuario.',
                'modulos_relacionados' => 'Interfaces Web, Programacion, Proyecto',
                'competencias' => 'UI/UX, consumo de APIs y desarrollo frontend',
                'tareas_principales' => 'Maquetar vistas, adaptar componentes y validar accesibilidad',
                'herramientas' => 'React, CSS, Figma, Git',
                'objetivos_formativos' => 'Consolidar habilidades de frontend en un proyecto real',
                'requisitos_tecnicos' => 'JavaScript y CSS basicos',
                'modalidad_detalle' => 'Oferta cerrada con evaluacion finalizada.',
                'dias_presenciales' => null,
                'num_plazas' => [1, 2],
                'fecha_min' => 50,
                'fecha_max' => 90,
            ],
            [
                'titulo' => 'Practicas cerradas en soporte de sistemas',
                'descripcion' => 'Vacante cerrada destinada a mantenimiento de equipos, incidencias y apoyo a usuarios internos.',
                'modulos_relacionados' => 'Sistemas Operativos, Redes, Seguridad Informática',
                'competencias' => 'Atencion a usuarios, resolucion de incidencias y soporte tecnico',
                'tareas_principales' => 'Resolver incidencias, documentar procedimientos y apoyar despliegues',
                'herramientas' => 'Windows, Linux, Docker, Git',
                'objetivos_formativos' => 'Asimilar procesos de soporte y administracion de sistemas',
                'requisitos_tecnicos' => 'Conocimientos basicos de hardware y sistemas',
                'modalidad_detalle' => 'Oferta cerrada tras completar la seleccion del alumnado.',
                'dias_presenciales' => null,
                'num_plazas' => [1, 3],
                'fecha_min' => 55,
                'fecha_max' => 100,
            ],
        ];

        if ($empresas->isEmpty() || $ciclos->isEmpty()) {
            return;
        }

        foreach ($empresas as $index => $empresa) {
            $ciclo = $ciclos[$index % $ciclos->count()];

            foreach ($vacantesAbiertas as $vacanteIndex => $plantilla) {
                Vacante::updateOrCreate(
                    [
                        'id_empresa' => $empresa->id_empresa,
                        'titulo' => $plantilla['titulo'] . ' - ' . $empresa->nombre,
                    ],
                    [
                        'id_ciclo' => $ciclo->id_ciclo,
                        'curso_objetivo' => $cursos[array_rand($cursos)],
                        'sector_empresa' => $empresa->sector,
                        'centros_colaboradores' => 'IES '.$empresa->municipio.' Norte, IES '.$empresa->municipio.' Centro',
                        'descripcion' => $plantilla['descripcion'],
                        'modulos_relacionados' => $plantilla['modulos_relacionados'],
                        'competencias' => $plantilla['competencias'],
                        'tareas_principales' => $plantilla['tareas_principales'],
                        'herramientas' => $plantilla['herramientas'],
                        'objetivos_formativos' => $plantilla['objetivos_formativos'],
                        'requisitos_tecnicos' => $plantilla['requisitos_tecnicos'],
                        'requisitos_personales' => 'Responsabilidad, comunicacion efectiva, trabajo en equipo y autonomia',
                        'requisitos_adicionales' => 'No se requiere carnet ni idioma extra salvo vacantes concretas',
                        'modalidad' => $modalidades[($index + $vacanteIndex) % count($modalidades)],
                        'modalidad_detalle' => $plantilla['modalidad_detalle'],
                        'dias_presenciales' => $plantilla['dias_presenciales'],
                        'lugar_practicas' => 'Oficina principal '.$empresa->municipio.', '.$empresa->direccion,
                        'permite_remoto_municipio' => true,
                        'municipio' => $empresa->municipio,
                        'num_plazas' => rand($plantilla['num_plazas'][0], $plantilla['num_plazas'][1]),
                        'fecha_publicacion' => Carbon::now()->subDays(rand($plantilla['fecha_min'], $plantilla['fecha_max']))->toDateString(),
                        'estado' => 'Abierta',
                    ]
                );
            }

            foreach ($vacantesCerradas as $vacanteIndex => $plantilla) {
                Vacante::updateOrCreate(
                    [
                        'id_empresa' => $empresa->id_empresa,
                        'titulo' => $plantilla['titulo'] . ' - ' . $empresa->nombre,
                    ],
                    [
                        'id_ciclo' => $ciclo->id_ciclo,
                        'curso_objetivo' => $cursos[array_rand($cursos)],
                        'sector_empresa' => $empresa->sector,
                        'centros_colaboradores' => 'IES '.$empresa->municipio.' Norte, IES '.$empresa->municipio.' Centro',
                        'descripcion' => $plantilla['descripcion'],
                        'modulos_relacionados' => $plantilla['modulos_relacionados'],
                        'competencias' => $plantilla['competencias'],
                        'tareas_principales' => $plantilla['tareas_principales'],
                        'herramientas' => $plantilla['herramientas'],
                        'objetivos_formativos' => $plantilla['objetivos_formativos'],
                        'requisitos_tecnicos' => $plantilla['requisitos_tecnicos'],
                        'requisitos_personales' => 'Responsabilidad, comunicacion efectiva, trabajo en equipo y autonomia',
                        'requisitos_adicionales' => 'No se requiere carnet ni idioma extra salvo vacantes concretas',
                        'modalidad' => $modalidades[($index + $vacanteIndex + 1) % count($modalidades)],
                        'modalidad_detalle' => $plantilla['modalidad_detalle'],
                        'dias_presenciales' => $plantilla['dias_presenciales'],
                        'lugar_practicas' => 'Oficina principal '.$empresa->municipio.', '.$empresa->direccion,
                        'permite_remoto_municipio' => true,
                        'municipio' => $empresa->municipio,
                        'num_plazas' => rand($plantilla['num_plazas'][0], $plantilla['num_plazas'][1]),
                        'fecha_publicacion' => Carbon::now()->subDays(rand($plantilla['fecha_min'], $plantilla['fecha_max']))->toDateString(),
                        'estado' => 'Cerrada',
                    ]
                );
            }
        }
    }
}
