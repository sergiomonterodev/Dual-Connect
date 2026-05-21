<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vacantes_guardadas', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('id_alumno');
            $table->unsignedBigInteger('id_vacante');
            $table->timestamps();

            $table->foreign('id_alumno')->references('id_alumno')->on('alumnos')->onDelete('cascade');
            $table->foreign('id_vacante')->references('id_vacante')->on('vacantes')->onDelete('cascade');
            $table->unique(['id_alumno', 'id_vacante']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vacantes_guardadas');
    }
};
