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
        Schema::create('centros', function (Blueprint $table) {
            $table->bigIncrements('id_centro');
            $table->unsignedBigInteger('id_usuario');
            $table->string('codigo_centro')->unique();
            $table->string('nombre');
            $table->string('direccion');
            $table->string('municipio');
            $table->string('telefono');
            $table->string('email');
            $table->timestamps();
            
            $table->foreign('id_usuario')
                ->references('id_usuario')
                ->on('usuarios')
                ->onDelete('cascade')
                ->onUpdate('cascade');
            $table->unique('id_usuario');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('centros');
    }
};
