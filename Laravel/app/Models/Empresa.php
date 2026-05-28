<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Empresa extends Model
{
    protected $table = 'empresas';
    protected $primaryKey = 'id_empresa';
    public $timestamps = true;
    protected $fillable = [
        'id_usuario',
        'nombre',
        'cif',
        'sector',
        'direccion',
        'municipio',
        'telefono',
        'email',
        'plan',
    ];

    /**
     * Relación: Una Empresa pertenece a un Usuario (N:1)
     */
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }

    /**
     * Relación: Una Empresa publica muchas Vacantes (1:N)
     */
    public function vacantes(): HasMany
    {
        return $this->hasMany(Vacante::class, 'id_empresa', 'id_empresa');
    }

    public function convenios(): HasMany
    {
        return $this->hasMany(Convenio::class, 'id_empresa', 'id_empresa');
    }
}
