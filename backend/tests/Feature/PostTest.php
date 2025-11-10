<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    private function authenticate(): array
    {
        $user = User::factory()->create();
        $token = $user->createToken('auth_token')->plainTextToken;
        return ['user' => $user, 'token' => $token];
    }

    public function test_user_can_list_their_posts(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];

        Post::factory()->count(5)->create(['user_id' => $user->id]);
        Post::factory()->count(3)->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->getJson('/api/posts');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'user_id', 'title', 'content', 'created_at', 'updated_at'],
                ],
                'current_page',
                'per_page',
                'total',
            ]);

        $this->assertCount(5, $response->json('data'));
    }

    public function test_user_can_list_posts_with_pagination(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];

        Post::factory()->count(25)->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->getJson('/api/posts?per_page=10');

        $response->assertStatus(200);
        $this->assertCount(10, $response->json('data'));
        $this->assertEquals(10, $response->json('per_page'));
    }

    public function test_user_can_create_post(): void
    {
        $auth = $this->authenticate();

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->postJson('/api/posts', [
                'title' => 'Test Post',
                'content' => 'This is a test post content',
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'id',
                'user_id',
                'title',
                'content',
                'created_at',
                'updated_at',
            ]);

        $this->assertDatabaseHas('posts', [
            'title' => 'Test Post',
            'content' => 'This is a test post content',
            'user_id' => $auth['user']->id,
        ]);
    }

    public function test_create_post_requires_title(): void
    {
        $auth = $this->authenticate();

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->postJson('/api/posts', [
                'content' => 'This is a test post content',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    public function test_create_post_requires_content(): void
    {
        $auth = $this->authenticate();

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->postJson('/api/posts', [
                'title' => 'Test Post',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['content']);
    }

    public function test_user_can_view_their_post(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];

        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->getJson('/api/posts/' . $post->id);

        $response->assertStatus(200)
            ->assertJson([
                'id' => $post->id,
                'title' => $post->title,
                'content' => $post->content,
            ]);
    }

    public function test_user_cannot_view_other_user_post(): void
    {
        $auth = $this->authenticate();
        $otherUser = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->getJson('/api/posts/' . $post->id);

        $response->assertStatus(404);
    }

    public function test_user_can_update_their_post(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];

        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->putJson('/api/posts/' . $post->id, [
                'title' => 'Updated Title',
                'content' => 'Updated content',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'title' => 'Updated Title',
                'content' => 'Updated content',
            ]);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Updated Title',
            'content' => 'Updated content',
        ]);
    }

    public function test_user_cannot_update_other_user_post(): void
    {
        $auth = $this->authenticate();
        $otherUser = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->putJson('/api/posts/' . $post->id, [
                'title' => 'Updated Title',
                'content' => 'Updated content',
            ]);

        $response->assertStatus(404);
    }

    public function test_update_post_requires_title(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];
        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->putJson('/api/posts/' . $post->id, [
                'content' => 'Updated content',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    public function test_update_post_requires_content(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];
        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->putJson('/api/posts/' . $post->id, [
                'title' => 'Updated Title',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['content']);
    }

    public function test_user_can_delete_their_post(): void
    {
        $auth = $this->authenticate();
        $user = $auth['user'];

        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->deleteJson('/api/posts/' . $post->id);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Post deleted successfully']);

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    public function test_user_cannot_delete_other_user_post(): void
    {
        $auth = $this->authenticate();
        $otherUser = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $auth['token'])
            ->deleteJson('/api/posts/' . $post->id);

        $response->assertStatus(404);
    }

    public function test_list_posts_requires_authentication(): void
    {
        $response = $this->getJson('/api/posts');

        $response->assertStatus(401);
    }

    public function test_create_post_requires_authentication(): void
    {
        $response = $this->postJson('/api/posts', [
            'title' => 'Test Post',
            'content' => 'Content',
        ]);

        $response->assertStatus(401);
    }

    public function test_view_post_requires_authentication(): void
    {
        $post = Post::factory()->create();

        $response = $this->getJson('/api/posts/' . $post->id);

        $response->assertStatus(401);
    }

    public function test_update_post_requires_authentication(): void
    {
        $post = Post::factory()->create();

        $response = $this->putJson('/api/posts/' . $post->id, [
            'title' => 'Updated',
            'content' => 'Updated',
        ]);

        $response->assertStatus(401);
    }

    public function test_delete_post_requires_authentication(): void
    {
        $post = Post::factory()->create();

        $response = $this->deleteJson('/api/posts/' . $post->id);

        $response->assertStatus(401);
    }
}

