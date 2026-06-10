<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class Usuario extends Authenticatable implements JWTSubject
{
    protected $table = 'usuarios';
    protected $primaryKey = 'id_usuario';
    public $timestamps = true;
    protected $fillable = [
        'nombre',
        'apellidos',
        'email',
        'password',
        'rol',
        'foto_url',
    ];
    protected $hidden = [
        'password',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'rol' => $this->rol,
        ];
    }

    /**
     * Relación: Un Usuario tiene un Centro (1:1)
     */
    public function centro(): HasOne
    {
        return $this->hasOne(Centro::class, 'id_usuario', 'id_usuario');
    }

    /**
     * Relación: Un Usuario tiene una Empresa (1:1)
     */
    public function empresa(): HasOne
    {
        return $this->hasOne(Empresa::class, 'id_usuario', 'id_usuario');
    }

    /**
     * Relación: Un Usuario tiene un Alumno (1:1)
     */
    public function alumno(): HasOne
    {
        return $this->hasOne(Alumno::class, 'id_usuario', 'id_usuario');
    }
}
