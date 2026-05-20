<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Centro;
use App\Models\Ciclo;
use App\Models\Empresa;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    private function guard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = Auth::guard('api');

        return $guard;
    }

    private function userPayload(): array
    {
        $user = $this->guard()->user();

        return [
            'id_usuario' => $user->id_usuario,
            'nombre' => $user->nombre,
            'apellidos' => $user->apellidos,
            'email' => $user->email,
            'rol' => $user->rol,
            'foto_url' => $user->foto_url,
        ];
    }

    private function tokenPayload(string $token): JsonResponse
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $this->guard()->factory()->getTTL() * 60,
            'user' => $this->userPayload(),
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:4'],
        ]);

        if (! $token = $this->guard()->attempt($credentials)) {
            return response()->json([
                'message' => 'Credenciales incorrectas.',
            ], 401);
        }

        $user = $this->guard()->user();

        $roleRecordExists = match ($user->rol) {
            'empresa' => $user->empresa()->exists(),
            'alumno'  => $user->alumno()->exists(),
            'centro'  => $user->centro()->exists(),
            default   => true,
        };

        if (! $roleRecordExists) {
            $this->guard()->logout();

            return response()->json([
                'message' => 'La cuenta está incompleta o ha sido eliminada. Contacta con el administrador.',
            ], 403);
        }

        return $this->tokenPayload($token);
    }

    public function registerEmpresa(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombreEmpresa' => ['required', 'string', 'max:255'],
            'emailContacto' => ['required', 'email', 'max:255', 'unique:usuarios,email', 'unique:empresas,email'],
            'cif' => ['required', 'string', 'regex:/^[A-Z][0-9]{8}$/i', 'unique:empresas,cif'],
            'telefono' => ['required', 'string', 'regex:/^[0-9]{9}$/', 'unique:empresas,telefono'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        if (Centro::where('telefono', $data['telefono'])->exists()) {
            throw ValidationException::withMessages([
                'telefono' => ['El teléfono ya está en uso.'],
            ]);
        }

        $user = DB::transaction(function () use ($data): Usuario {
            $user = Usuario::create([
                'nombre' => $data['nombreEmpresa'],
                'apellidos' => 'Empresa',
                'email' => $data['emailContacto'],
                'password' => $data['password'],
                'rol' => 'empresa',
            ]);

            Empresa::create([
                'id_usuario' => $user->id_usuario,
                'nombre' => $data['nombreEmpresa'],
                'cif' => strtoupper($data['cif']),
                'sector' => 'Sin especificar',
                'direccion' => 'Sin especificar',
                'municipio' => 'Sin especificar',
                'telefono' => $data['telefono'],
                'email' => $data['emailContacto'],
            ]);

            return $user;
        });

        $token = $this->guard()->login($user);

        return $this->tokenPayload($token);
    }

    public function registerCentro(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombreCentro' => ['required', 'string', 'max:255'],
            'emailContacto' => ['required', 'email', 'max:255', 'unique:usuarios,email', 'unique:centros,email'],
            'codigoCentro' => ['required', 'string', 'regex:/^[A-Z]{3}[0-9]{3}$/', 'unique:centros,codigo_centro'],
            'telefono' => ['required', 'string', 'regex:/^[0-9]{9}$/', 'unique:centros,telefono'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        if (Empresa::where('telefono', $data['telefono'])->exists()) {
            throw ValidationException::withMessages([
                'telefono' => ['El teléfono ya está en uso.'],
            ]);
        }

        $user = DB::transaction(function () use ($data): Usuario {
            $user = Usuario::create([
                'nombre' => $data['nombreCentro'],
                'apellidos' => 'Centro',
                'email' => $data['emailContacto'],
                'password' => $data['password'],
                'rol' => 'centro',
            ]);

            Centro::create([
                'id_usuario' => $user->id_usuario,
                'codigo_centro' => strtoupper($data['codigoCentro']),
                'nombre' => $data['nombreCentro'],
                'direccion' => 'Sin especificar',
                'municipio' => 'Sin especificar',
                'telefono' => $data['telefono'],
                'email' => $data['emailContacto'],
            ]);

            return $user;
        });

        $token = $this->guard()->login($user);

        return $this->tokenPayload($token);
    }

    public function registerAlumno(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombreCompleto' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:usuarios,email'],
            'dni' => ['required', 'string', 'regex:/^[0-9]{8}[A-Z]$/', 'unique:alumnos,dni'],
            'centro' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        $targetCentro = Centro::whereRaw('LOWER(nombre) = ?', [mb_strtolower($data['centro'])])->first();
        if (! $targetCentro) {
            throw ValidationException::withMessages([
                'centro' => ['No existe un centro con ese nombre.'],
            ]);
        }

        $targetCiclo = Ciclo::query()->orderBy('id_ciclo')->first();
        if (! $targetCiclo) {
            throw ValidationException::withMessages([
                'centro' => ['No hay ciclos disponibles para registrar alumnos.'],
            ]);
        }

        $fullName = preg_split('/\s+/', trim($data['nombreCompleto'])) ?: [];
        $nombre = array_shift($fullName) ?: $data['nombreCompleto'];
        $apellidos = trim(implode(' ', $fullName));
        if ($apellidos === '') {
            $apellidos = 'Alumno';
        }

        $user = DB::transaction(function () use ($data, $targetCentro, $targetCiclo, $nombre, $apellidos): Usuario {
            $user = Usuario::create([
                'nombre' => $nombre,
                'apellidos' => $apellidos,
                'email' => $data['email'],
                'password' => $data['password'],
                'rol' => 'alumno',
            ]);

            Alumno::create([
                'id_usuario' => $user->id_usuario,
                'id_centro' => $targetCentro->id_centro,
                'id_ciclo' => $targetCiclo->id_ciclo,
                'dni' => strtoupper($data['dni']),
                'sexo' => null,
                'curso' => 'Sin especificar',
                'disponibilidad' => 'Sin especificar',
                'municipio' => 'Sin especificar',
                'foto_url' => null,
                'cv_url' => null,
            ]);

            return $user;
        });

        $token = $this->guard()->login($user);

        return $this->tokenPayload($token);
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'centros'           => Centro::count(),
            'empresas'          => Empresa::count(),
            'alumnos'           => Alumno::count(),
            'vacantes_abiertas' => \App\Models\Vacante::where('estado', 'Abierta')->count(),
        ]);
    }

    public function listCentros(): JsonResponse
    {
        $centros = Centro::query()
            ->orderBy('nombre')
            ->get(['id_centro', 'nombre']);

        return response()->json([
            'centros' => $centros,
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json([
            'user' => $this->userPayload(),
        ]);
    }

    public function refresh(): JsonResponse
    {
        return $this->tokenPayload($this->guard()->refresh());
    }

    public function logout(): JsonResponse
    {
        $this->guard()->logout();

        return response()->json([
            'message' => 'Sesion cerrada correctamente.',
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = Usuario::where('email', $data['email'])->first();

        if (! $user) {
            return response()->json(['message' => 'No existe ninguna cuenta con ese email.'], 404);
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->upsert(
            [['email' => $data['email'], 'token' => $token, 'created_at' => now()]],
            ['email'],
            ['token', 'created_at']
        );

        return response()->json([
            'message' => 'Token generado. En producción se enviaría por email.',
            'token' => $token,
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'                 => ['required', 'email'],
            'token'                 => ['required', 'string'],
            'password'              => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $data['email'])
            ->where('token', $data['token'])
            ->first();

        if (! $record) {
            return response()->json(['message' => 'Token inválido o email incorrecto.'], 422);
        }

        if (now()->diffInMinutes($record->created_at) > 60) {
            return response()->json(['message' => 'El token ha expirado. Solicita uno nuevo.'], 422);
        }

        $user = Usuario::where('email', $data['email'])->first();

        if (! $user) {
            return response()->json(['message' => 'No existe ninguna cuenta con ese email.'], 404);
        }

        $user->update(['password' => $data['password']]);

        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Contraseña actualizada correctamente.']);
    }
}
