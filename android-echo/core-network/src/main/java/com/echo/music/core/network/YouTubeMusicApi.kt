package com.echo.music.core.network

import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.Query

/**
 * Read-only YouTube Data API v3 interface (youtube.readonly OAuth scope).
 * Pass Bearer tokens obtained via Google Sign-In strictly in memory; never hardcode keys.
 */
interface YouTubeMusicApi {
    @GET("youtube/v3/playlists")
    suspend fun listMyPlaylists(
        @Header("Authorization") bearerToken: String,
        @Query("part") part: String = "snippet,contentDetails",
        @Query("mine") mine: Boolean = true,
        @Query("maxResults") maxResults: Int = 25,
    ): Map<String, Any>

    @GET("youtube/v3/playlistItems")
    suspend fun listPlaylistItems(
        @Header("Authorization") bearerToken: String,
        @Query("part") part: String = "snippet",
        @Query("playlistId") playlistId: String,
        @Query("maxResults") maxResults: Int = 50,
    ): Map<String, Any>
}
