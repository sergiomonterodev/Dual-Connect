<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VacanteGuardada extends Model
{
    protected $table = 'vacantes_guardadas';
    protected $fillable = ['id_alumno', 'id_vacante'];

    public function vacante(): BelongsTo
    {
        return $this->belongsTo(Vacante::class, 'id_vacante', 'id_vacante');
    }
}
