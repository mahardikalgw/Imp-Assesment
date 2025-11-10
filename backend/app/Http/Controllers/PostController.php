<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PostController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = $request->get('per_page', 15);
        $posts = Post::where('user_id', $request->user()->id)
            ->latest()
            ->paginate($perPage);

        return response()->json($posts);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post = Post::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
        ]);

        return response()->json($post, 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $post = Post::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($post);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $post = Post::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post->update($validated);

        return response()->json($post);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $post = Post::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $post->delete();

        return response()->json(['message' => 'Post deleted successfully']);
    }
}
