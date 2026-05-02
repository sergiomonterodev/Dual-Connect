<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('convenios', function (Blueprint $table) {
            $table->bigIncrements('id_convenio');
            $table->unsignedBigInteger('id_centro');
            $table->unsignedBigInteger('id_empresa');
            $table->date('fecha_inicio');
            $table->string('estado')->default('Activo');
            $table->timestamps();

            $table->foreign('id_centro')->references('id_centro')->on('centros')->onDelete('cascade');
            $table->foreign('id_empresa')->references('id_empresa')->on('empresas')->onDelete('cascade');
            $table->unique(['id_centro', 'id_empresa']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('convenios');
    }
};
