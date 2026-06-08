<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller {
    public function index() {
        return User::with('role')->latest()->paginate(20);
    }

    public function store(Request $request) {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role_id' => 'required|exists:roles,id',
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role_id' => $request->role_id,
        ]);
        return response()->json($user->load('role'), 201);
    }

    public function show(User $user) {
        return $user->load('role');
    }

    public function update(Request $request, User $user) {
        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,'.$user->id,
            'password' => 'sometimes|string|min:6',
            'role_id' => 'sometimes|exists:roles,id',
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);

        $data = $request->only(['name', 'email', 'role_id']);
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }
        $user->update($data);
        return $user->load('role');
    }

    public function destroy(User $user) {
        if ($user->id === auth()->id()) {
            return response()->json(['error' => 'Cannot delete yourself'], 422);
        }
        $user->delete();
        return response()->json(null, 204);
    }

    public function roles() {
        return Role::all(['id', 'name']);
    }
}
