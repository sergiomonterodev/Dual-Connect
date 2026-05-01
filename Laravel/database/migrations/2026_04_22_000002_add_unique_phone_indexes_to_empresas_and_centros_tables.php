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
        Schema::table('empresas', function (Blueprint $table): void {
            $table->unique('telefono', 'empresas_telefono_unique');
        });

        Schema::table('centros', function (Blueprint $table): void {
            $table->unique('telefono', 'centros_telefono_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('empresas', function (Blueprint $table): void {
            $table->dropUnique('empresas_telefono_unique');
        });

        Schema::table('centros', function (Blueprint $table): void {
            $table->dropUnique('centros_telefono_unique');
        });
    }
};