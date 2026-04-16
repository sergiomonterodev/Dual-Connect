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
        Schema::create('candidaturas', function (Blueprint $table) {
            $table->bigIncrements('id_candidatura');
            $table->unsignedBigInteger('id_alumno');
            $table->unsignedBigInteger('id_vacante');
            $table->date('fecha_solicitud');
            $table->string('estado');
            $table->timestamps();
            
            $table->foreign('id_alumno')
                ->references('id_alumno')
                ->on('alumnos')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->foreign('id_vacante')
                ->references('id_vacante')
                ->on('vacantes')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->unique(['id_alumno', 'id_vacante']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('candidaturas');
    }
};
