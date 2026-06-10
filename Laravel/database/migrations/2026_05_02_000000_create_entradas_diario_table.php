<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entradas_diario', function (Blueprint $table) {
            $table->bigIncrements('id_entrada');
            $table->unsignedBigInteger('id_alumno');
            $table->string('titulo');
            $table->text('contenido');
            $table->date('fecha');
            $table->unsignedTinyInteger('horas')->nullable();
            $table->timestamps();

            $table->foreign('id_alumno')
                ->references('id_alumno')
                ->on('alumnos')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entradas_diario');
    }
};
