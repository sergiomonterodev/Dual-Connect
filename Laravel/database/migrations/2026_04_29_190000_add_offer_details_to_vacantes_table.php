<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('vacantes', function (Blueprint $table) {
            $table->string('sector_empresa')->nullable()->after('titulo');
            $table->text('centros_colaboradores')->nullable()->after('sector_empresa');
            $table->string('curso_objetivo')->default('Ambos')->after('id_ciclo');
            $table->text('modulos_relacionados')->nullable()->after('descripcion');
            $table->text('competencias')->nullable()->after('modulos_relacionados');
            $table->text('tareas_principales')->nullable()->after('competencias');
            $table->text('herramientas')->nullable()->after('tareas_principales');
            $table->text('objetivos_formativos')->nullable()->after('herramientas');
            $table->text('requisitos_tecnicos')->nullable()->after('objetivos_formativos');
            $table->text('requisitos_personales')->nullable()->after('requisitos_tecnicos');
            $table->text('requisitos_adicionales')->nullable()->after('requisitos_personales');
            $table->text('modalidad_detalle')->nullable()->after('modalidad');
            $table->string('dias_presenciales')->nullable()->after('modalidad_detalle');
            $table->string('lugar_practicas')->nullable()->after('dias_presenciales');
            $table->boolean('permite_remoto_municipio')->default(false)->after('lugar_practicas');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('vacantes', function (Blueprint $table) {
            $table->dropColumn([
                'sector_empresa',
                'centros_colaboradores',
                'curso_objetivo',
                'modulos_relacionados',
                'competencias',
                'tareas_principales',
                'herramientas',
                'objetivos_formativos',
                'requisitos_tecnicos',
                'requisitos_personales',
                'requisitos_adicionales',
                'modalidad_detalle',
                'dias_presenciales',
                'lugar_practicas',
                'permite_remoto_municipio',
            ]);
        });
    }
};
