<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evaluaciones', function (Blueprint $table) {
            $table->bigIncrements('id_evaluacion');
            $table->unsignedBigInteger('id_candidatura')->unique();
            $table->tinyInteger('nota');
            $table->text('comentario')->nullable();
            $table->timestamps();

            $table->foreign('id_candidatura')
                ->references('id_candidatura')
                ->on('candidaturas')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evaluaciones');
    }
};
