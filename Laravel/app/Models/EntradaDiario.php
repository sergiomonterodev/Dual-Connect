<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EntradaDiario extends Model
{
    protected $table = 'entradas_diario';
    protected $primaryKey = 'id_entrada';
    public $timestamps = true;
    protected $fillable = [
        'id_alumno',
        'titulo',
        'contenido',
        'fecha',
        'horas',
    ];

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'id_alumno', 'id_alumno');
    }
}
