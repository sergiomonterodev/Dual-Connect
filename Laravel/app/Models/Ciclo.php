<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ciclo extends Model
{
    protected $table = 'ciclos';
    protected $primaryKey = 'id_ciclo';
    public $timestamps = true;
    protected $fillable = [
        'nombre',
        'familia_profesional',
        'grado',
        'activo',
    ];

    protected $casts = ['activo' => 'boolean'];

    /**
     * Relación: Un Ciclo tiene muchos Alumnos (1:N)
     */
    public function alumnos(): HasMany
    {
        return $this->hasMany(Alumno::class, 'id_ciclo', 'id_ciclo');
    }

    /**
     * Relación: Un Ciclo tiene muchas Vacantes (1:N)
     */
    public function vacantes(): HasMany
    {
        return $this->hasMany(Vacante::class, 'id_ciclo', 'id_ciclo');
    }
}
