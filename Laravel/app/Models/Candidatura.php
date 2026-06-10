<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Candidatura extends Model
{
    protected $table = 'candidaturas';
    protected $primaryKey = 'id_candidatura';
    public $timestamps = true;
    protected $fillable = [
        'id_alumno',
        'id_vacante',
        'fecha_solicitud',
        'estado'
    ];

    protected $casts = [
        'fecha_solicitud' => 'date'
    ];

    /**
     * Relación: Una Candidatura pertenece a un Alumno (N:1)
     */
    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'id_alumno', 'id_alumno');
    }

    /**
     * Relación: Una Candidatura pertenece a una Vacante (N:1)
     */
    public function vacante(): BelongsTo
    {
        return $this->belongsTo(Vacante::class, 'id_vacante', 'id_vacante');
    }

    public function evaluacion(): HasOne
    {
        return $this->hasOne(Evaluacion::class, 'id_candidatura', 'id_candidatura');
    }
}
