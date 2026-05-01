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
        Schema::create('alumnos', function (Blueprint $table) {
            $table->bigIncrements('id_alumno');
            $table->unsignedBigInteger('id_usuario');
            $table->unsignedBigInteger('id_centro');
            $table->unsignedBigInteger('id_ciclo');
            $table->string('dni')->unique();
            $table->string('curso');
            $table->string('disponibilidad');
            $table->string('municipio');
            $table->string('cv_url')->nullable();
            $table->timestamps();
            
            $table->foreign('id_usuario')
                ->references('id_usuario')
                ->on('usuarios')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->foreign('id_centro')
                ->references('id_centro')
                ->on('centros')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->foreign('id_ciclo')
                ->references('id_ciclo')
                ->on('ciclos')
                ->onDelete('restrict')
                ->onUpdate('cascade');
            $table->unique('id_usuario');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('alumnos');
    }
};
