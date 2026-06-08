<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EquipmentController extends Controller {
    public function index(Request $request) {
        return Equipment::with(['family', 'upcomingPlans'])
            ->filter($request->only(['family_id', 'criticality'])) // scopes
            ->paginate(15);
    }
    public function store(Request $request) {
        $validator = Validator::make($request->all(), [
            'reference' => 'required|unique:equipments',
            'name' => 'required',
            'family_id' => 'exists:families,id',
            'criticality' => 'in:low,medium,high',
            'control_frequency' => 'required|integer|min:1',
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);
        return response()->json(Equipment::create($request->all()), 201);
    }
    public function show(Equipment $equipment) {
        $equipment->load(['family', 'upcomingPlans', 'lastControl']);
        return $equipment;
    }
    public function update(Request $request, Equipment $equipment) {
        $validator = Validator::make($request->all(), [
            'reference' => 'unique:equipments,reference,'.$equipment->id,
            // ... autres règles
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);
        $equipment->update($request->all());
        return $equipment;
    }
    public function destroy(Equipment $equipment) {
        $equipment->delete();
        return response()->json(null, 204);
    }
}
