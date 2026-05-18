<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Alumno extends Model
{
    protected $table = 'alumnos';
    protected $primaryKey = 'id_alumno';
    public $timestamps = true;
    protected $fillable = [
        'id_usuario',
        'id_centro',
        'id_ciclo',
        'dni',
        'sexo',
        'curso',
        'disponibilidad',
        'municipio',
        'foto_url',
        'cv_url'
    ];

    /**
     * Relación: Un Alumno pertenece a un Usuario (N:1)
     */
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }

    /**
     * Relación: Un Alumno pertenece a un Centro (N:1)
     */
    public function centro(): BelongsTo
    {
        return $this->belongsTo(Centro::class, 'id_centro', 'id_centro');
    }

    /**
     * Relación: Un Alumno se matricula a un Ciclo (N:1)
     */
    public function ciclo(): BelongsTo
    {
        return $this->belongsTo(Ciclo::class, 'id_ciclo', 'id_ciclo');
    }

    /**
     * Relación: Un Alumno solicita muchas Candidaturas (1:N)
     */
    public function candidaturas(): HasMany
    {
        return $this->hasMany(Candidatura::class, 'id_alumno', 'id_alumno');
    }

    public function entradasDiario(): HasMany
    {
        return $this->hasMany(EntradaDiario::class, 'id_alumno', 'id_alumno');
    }
}
