<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!$request->user() || !$request->user()->role) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $userRole = strtolower($request->user()->role->name);
        
        // Map English role names to French DB role names
        $roleNormalizationMap = [
            'admin'       => 'admin',
            'planner'     => 'planificateur',
            'technician'  => 'technicien',
            'consultant'  => 'consultant',
        ];
        
        // Normalize roles and handle pipe-separated strings (e.g. "admin|planner")
        $allRoles = [];
        foreach ($roles as $roleGroup) {
            foreach (explode('|', $roleGroup) as $role) {
                $role = strtolower(trim($role));
                $allRoles[] = $roleNormalizationMap[$role] ?? $role;
            }
        }

        if (!in_array($userRole, $allRoles)) {
            return response()->json(['message' => 'Forbidden: Insufficient permissions'], 403);
        }

        return $next($request);
    }
}
