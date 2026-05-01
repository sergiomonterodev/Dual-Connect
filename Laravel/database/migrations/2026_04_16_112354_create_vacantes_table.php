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
        Schema::create('vacantes', function (Blueprint $table) {
            $table->bigIncrements('id_vacante');
            $table->unsignedBigInteger('id_empresa');
            $table->unsignedBigInteger('id_ciclo');
            $table->string('titulo');
            $table->text('descripcion');
            $table->string('modalidad');
            $table->string('municipio');
            $table->integer('num_plazas');
            $table->date('fecha_publicacion');
            $table->string('estado');
            $table->timestamps();
            
            $table->foreign('id_empresa')
                ->references('id_empresa')
                ->on('empresas')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->foreign('id_ciclo')
                ->references('id_ciclo')
                ->on('ciclos')
                ->onDelete('restrict')
                ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vacantes');
    }
};
