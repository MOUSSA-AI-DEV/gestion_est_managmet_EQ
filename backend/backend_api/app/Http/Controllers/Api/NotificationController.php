<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller {
    public function index(Request $request) {
        return auth()->user()->notifications()
            ->when($request->unread, fn($q) => $q->whereNull('read_at'))
            ->with('notifiable') 
            ->latest()->paginate(20);
    }
    public function markAsRead(Request $request, $id) {
        $notification = auth()->user()->notifications()->findOrFail($id);
        $notification->update(['read_at' => now()]);
        return response()->json($notification);
    }
    public function markAllAsRead() {
        auth()->user()->unreadNotifications()->update(['read_at' => now()]);
        return response()->json(['message' => 'All read']);
    }
}
