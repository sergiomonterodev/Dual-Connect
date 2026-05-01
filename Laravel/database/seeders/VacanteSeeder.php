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
        $modalidades = ['Presencial', 'Remoto', 'Híbrido'];
        $cursos = ['1º', '2º', 'Ambos'];
        $ofertas = [
            [
                'titulo' => 'Practicas Full Stack en producto digital',
                'descripcion' => 'Colaboraras con el equipo de producto desarrollando funcionalidades en Laravel y React, participando en analisis, desarrollo y pruebas.',
                'modulos_relacionados' => 'Programacion, Bases de Datos, Entornos de Desarrollo',
                'competencias' => 'Desarrollo backend, consultas SQL, control de versiones y trabajo en equipo',
                'tareas_principales' => 'Implementar endpoints, maquetar vistas, escribir pruebas y documentar avances',
                'herramientas' => 'Laravel, React, MySQL, Git, Jira',
                'objetivos_formativos' => 'Aplicar buenas practicas de desarrollo y completar el ciclo de una funcionalidad de software',
                'requisitos_tecnicos' => 'Conocimientos basicos de PHP, JavaScript y bases de datos relacionales',
            ],
            [
                'titulo' => 'Practicas en soporte y sistemas',
                'descripcion' => 'Daras apoyo en mantenimiento de equipos, gestion de incidencias y automatizacion de tareas internas del departamento IT.',
                'modulos_relacionados' => 'Sistemas Informaticos, Servicios en Red, Seguridad Informatica',
                'competencias' => 'Resolucion de incidencias, administracion basica y atencion al usuario',
                'tareas_principales' => 'Registrar incidencias, preparar equipos y actualizar inventario tecnico',
                'herramientas' => 'GLPI, Active Directory, Microsoft 365, scripts de automatizacion',
                'objetivos_formativos' => 'Entender la operativa diaria de soporte tecnico y continuidad de servicio',
                'requisitos_tecnicos' => 'Nociones de redes, sistemas operativos y soporte a usuario final',
            ],
            [
                'titulo' => 'Practicas en analisis de datos',
                'descripcion' => 'Trabajaras con cuadros de mando, limpieza de datos y automatizacion de informes para negocio y operaciones.',
                'modulos_relacionados' => 'Bases de Datos, Sistemas de Gestion Empresarial, Proyecto',
                'competencias' => 'Analisis de datos, visualizacion y pensamiento critico',
                'tareas_principales' => 'Consolidar fuentes de datos, crear reportes y validar metricas',
                'herramientas' => 'SQL, Excel, Power BI, Python',
                'objetivos_formativos' => 'Transformar datos en informacion accionable para toma de decisiones',
                'requisitos_tecnicos' => 'Manejo basico de SQL y hojas de calculo',
            ],
            [
                'titulo' => 'Practicas en ciberseguridad junior',
                'descripcion' => 'Apoyaras al equipo en revision de alertas, buenas practicas de seguridad y documentacion de incidentes.',
                'modulos_relacionados' => 'Seguridad Informatica, Redes, Servicios en Red',
                'competencias' => 'Conciencia de seguridad, analisis y comunicacion tecnica',
                'tareas_principales' => 'Monitorizar alertas, revisar configuraciones y apoyar auditorias internas',
                'herramientas' => 'SIEM, antivirus corporativo, herramientas de hardening',
                'objetivos_formativos' => 'Adquirir base practica en prevencion y respuesta ante incidentes',
                'requisitos_tecnicos' => 'Conocimientos basicos de redes y ciberseguridad',
            ],
            [
                'titulo' => 'Practicas en desarrollo backend',
                'descripcion' => 'Te incorporaras al equipo backend para construir APIs, mejorar integraciones y documentar servicios internos.',
                'modulos_relacionados' => 'Programacion, Acceso a Datos, Despliegue de Aplicaciones',
                'competencias' => 'Diseno de APIs, integracion y calidad de codigo',
                'tareas_principales' => 'Crear endpoints, optimizar consultas y versionar cambios',
                'herramientas' => 'Laravel, Postman, MySQL, GitLab',
                'objetivos_formativos' => 'Consolidar buenas practicas de backend y contratos API',
                'requisitos_tecnicos' => 'Conocimiento de PHP y SQL',
            ],
            [
                'titulo' => 'Practicas en aplicaciones empresariales',
                'descripcion' => 'Participaras en mejoras funcionales, validaciones y soporte de aplicaciones internas usadas por distintas areas.',
                'modulos_relacionados' => 'Sistemas de Gestion Empresarial, Programacion, FOL',
                'competencias' => 'Analisis funcional, comunicacion y orientacion a usuario',
                'tareas_principales' => 'Validar flujos, resolver incidencias y proponer mejoras funcionales',
                'herramientas' => 'ERP interno, gestor de tickets, SQL',
                'objetivos_formativos' => 'Entender el impacto de los sistemas en procesos de negocio',
                'requisitos_tecnicos' => 'Manejo basico de aplicaciones de gestion y consultas simples',
            ],
            [
                'titulo' => 'Practicas en QA y testing',
                'descripcion' => 'Ayudaras en testing manual, pruebas de regresion y seguimiento de incidencias funcionales antes de despliegues.',
                'modulos_relacionados' => 'Entornos de Desarrollo, Programacion, Proyecto',
                'competencias' => 'Atencion al detalle, pensamiento analitico y organizacion',
                'tareas_principales' => 'Diseñar casos de prueba, ejecutar planes y reportar hallazgos',
                'herramientas' => 'Jira, TestRail, Postman, Cypress',
                'objetivos_formativos' => 'Asegurar calidad funcional y tecnica de entregables',
                'requisitos_tecnicos' => 'Conceptos basicos de testing y ciclo de vida del software',
            ],
            [
                'titulo' => 'Practicas en telecom y redes',
                'descripcion' => 'Colaboraras en configuracion basica de redes, monitorizacion y tareas de soporte tecnico de infraestructura.',
                'modulos_relacionados' => 'Redes Locales, Servicios en Red, Seguridad Informatica',
                'competencias' => 'Diagnostico tecnico, comunicacion y trabajo meticuloso',
                'tareas_principales' => 'Apoyar configuraciones, controlar monitorizacion y documentar incidencias',
                'herramientas' => 'Cisco Packet Tracer, Zabbix, Wireshark',
                'objetivos_formativos' => 'Conocer la operacion basica de redes corporativas',
                'requisitos_tecnicos' => 'Fundamentos de redes y direccionamiento IP',
            ],
            [
                'titulo' => 'Practicas en automatizacion de procesos',
                'descripcion' => 'Participaras en scripts de automatizacion, revision de procesos y mejora continua del area operativa.',
                'modulos_relacionados' => 'Programacion, Empresa e Iniciativa Emprendedora, Proyecto',
                'competencias' => 'Mejora continua, automatizacion y analisis de procesos',
                'tareas_principales' => 'Mapear procesos, automatizar tareas repetitivas y medir resultados',
                'herramientas' => 'Python, Power Automate, hojas de calculo avanzadas',
                'objetivos_formativos' => 'Reducir tiempos operativos y aumentar calidad de ejecucion',
                'requisitos_tecnicos' => 'Bases de programacion y manejo de flujos de trabajo',
            ],
            [
                'titulo' => 'Practicas en desarrollo web corporativo',
                'descripcion' => 'Desarrollaras componentes web, mantenimiento de portales y pequenas evoluciones solicitadas por negocio.',
                'modulos_relacionados' => 'Lenguajes de Marcas, Diseno de Interfaces Web, Desarrollo Web en Entorno Cliente',
                'competencias' => 'Maquetacion, experiencia de usuario y mantenimiento evolutivo',
                'tareas_principales' => 'Actualizar componentes, optimizar vistas y revisar accesibilidad',
                'herramientas' => 'HTML, CSS, JavaScript, React',
                'objetivos_formativos' => 'Entregar interfaces funcionales y mantenibles',
                'requisitos_tecnicos' => 'Conocimientos de maquetacion y JavaScript',
            ],
            [
                'titulo' => 'Practicas en helpdesk tecnico',
                'descripcion' => 'Atenderas incidencias de primer nivel, altas de usuarios y soporte funcional para herramientas corporativas.',
                'modulos_relacionados' => 'Sistemas Informaticos, Aplicaciones Ofimaticas, Servicios en Red',
                'competencias' => 'Comunicacion, empatía con usuario y resolucion de problemas',
                'tareas_principales' => 'Registrar tickets, dar soporte remoto y escalar incidencias',
                'herramientas' => 'Service desk, control remoto, base de conocimiento interna',
                'objetivos_formativos' => 'Adquirir solvencia en soporte tecnico y gestion de incidencias',
                'requisitos_tecnicos' => 'Manejo basico de sistemas operativos y ofimatica',
            ],
            [
                'titulo' => 'Practicas en integracion de sistemas',
                'descripcion' => 'Apoyaras la conexion entre plataformas, validacion de datos y seguimiento de integraciones con terceros.',
                'modulos_relacionados' => 'Acceso a Datos, Programacion de Servicios y Procesos, Despliegue de Aplicaciones',
                'competencias' => 'Integracion, analisis de errores y documentacion tecnica',
                'tareas_principales' => 'Configurar integraciones, validar payloads y monitorizar flujos',
                'herramientas' => 'APIs REST, Postman, colas de mensajes, logs',
                'objetivos_formativos' => 'Entender la interoperabilidad entre sistemas empresariales',
                'requisitos_tecnicos' => 'Bases de APIs y estructuras JSON',
            ],
        ];

        if ($empresas->isEmpty() || $ciclos->isEmpty()) {
            return;
        }

        foreach ($ofertas as $index => $oferta) {
            $empresa = $empresas[$index % $empresas->count()];
            $ciclo = $ciclos[$index % $ciclos->count()];
            $modalidad = $modalidades[array_rand($modalidades)];
            $curso = $cursos[array_rand($cursos)];
            $esCerrada = $index % 3 === 0;
            $diasDesdePublicacion = $esCerrada ? rand(31, 90) : rand(1, 25);

            Vacante::create([
                'id_empresa' => $empresa->id_empresa,
                'id_ciclo' => $ciclo->id_ciclo,
                'curso_objetivo' => $curso,
                'titulo' => $oferta['titulo'],
                'sector_empresa' => $empresa->sector,
                'centros_colaboradores' => 'IES '.$empresa->municipio.' Norte, IES '.$empresa->municipio.' Centro',
                'descripcion' => $oferta['descripcion'],
                'modulos_relacionados' => $oferta['modulos_relacionados'],
                'competencias' => $oferta['competencias'],
                'tareas_principales' => $oferta['tareas_principales'],
                'herramientas' => $oferta['herramientas'],
                'objetivos_formativos' => $oferta['objetivos_formativos'],
                'requisitos_tecnicos' => $oferta['requisitos_tecnicos'],
                'requisitos_personales' => 'Responsabilidad, comunicacion efectiva, trabajo en equipo y autonomia',
                'requisitos_adicionales' => 'No se requiere carnet ni idioma extra salvo vacantes concretas',
                'modalidad' => $modalidad,
                'modalidad_detalle' => $modalidad === 'Híbrido'
                    ? 'Modelo mixto con acompanamiento presencial y tareas remotas coordinadas por tutor.'
                    : ($modalidad === 'Presencial'
                        ? 'La practica se desarrolla en oficina con supervision directa del equipo.'
                        : 'Trabajo remoto con reuniones de seguimiento semanales y mentoria continua.'),
                'dias_presenciales' => $modalidad === 'Híbrido' ? 'Lunes, miercoles y jueves' : null,
                'lugar_practicas' => 'Oficina principal '.$empresa->municipio.', '.$empresa->direccion,
                'permite_remoto_municipio' => $modalidad !== 'Presencial',
                'municipio' => $empresa->municipio,
                'num_plazas' => rand(1, 4),
                'fecha_publicacion' => Carbon::now()->subDays($diasDesdePublicacion)->toDateString(),
                'estado' => $esCerrada ? 'Cerrada' : 'Abierta'
            ]);
        }
    }
}
