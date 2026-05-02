<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Convenio extends Model
{
    protected $table = 'convenios';
    protected $primaryKey = 'id_convenio';
    public $timestamps = true;
    protected $fillable = ['id_centro', 'id_empresa', 'fecha_inicio', 'estado'];

    public function centro(): BelongsTo
    {
        return $this->belongsTo(Centro::class, 'id_centro', 'id_centro');
    }

    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class, 'id_empresa', 'id_empresa');
    }
}
