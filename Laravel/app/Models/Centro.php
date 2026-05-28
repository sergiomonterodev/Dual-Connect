<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Centro extends Model
{
    protected $table = 'centros';
    protected $primaryKey = 'id_centro';
    public $timestamps = true;
    protected $fillable = [
        'id_usuario',
        'codigo_centro',
        'nombre',
        'direccion',
        'municipio',
        'telefono',
        'email',
        'foto_url',
        'plan',
    ];

    /**
     * Relación: Un Centro pertenece a un Usuario (N:1)
     */
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }

    /**
     * Relación: Un Centro tiene muchos Alumnos (1:N)
     */
    public function alumnos(): HasMany
    {
        return $this->hasMany(Alumno::class, 'id_centro', 'id_centro');
    }

    public function convenios(): HasMany
    {
        return $this->hasMany(Convenio::class, 'id_centro', 'id_centro');
    }
}
