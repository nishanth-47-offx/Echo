package com.echo.music.core.database

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "tracks")
data class TrackEntity(
    @PrimaryKey val id: String,
    val title: String,
    val artistId: String,
    val artistName: String,
    val albumId: String,
    val albumTitle: String,
    val genre: String,
    val bpm: Int,
    val durationSec: Int,
    val coverUrl: String,
    val audioUri: String,
    val isLocal: Boolean = false,
    val isLiked: Boolean = false,
)

@Entity(tableName = "artists")
data class ArtistEntity(
    @PrimaryKey val id: String,
    val name: String,
    val role: String,
    val imageUrl: String,
    val isFollowed: Boolean = false,
)

@Entity(tableName = "albums")
data class AlbumEntity(
    @PrimaryKey val id: String,
    val title: String,
    val artistId: String,
    val year: Int,
    val coverUrl: String,
)

@Entity(tableName = "playlists")
data class PlaylistEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String,
    val owner: String = "Nishanth",
    val createdAt: Long,
)

@Entity(tableName = "playlist_tracks", primaryKeys = ["playlistId", "trackId"])
data class PlaylistTrackEntity(
    val playlistId: String,
    val trackId: String,
    val sortOrder: Int,
)

@Entity(tableName = "downloads")
data class DownloadEntity(
    @PrimaryKey val trackId: String,
    val localPath: String,
    val progress: Int,
    val status: String, // QUEUED, DOWNLOADING, PAUSED, FAILED, DONE
    val bytesTotal: Long,
    val hasSavedLyrics: Boolean,
)

@Entity(tableName = "lyrics")
data class LyricsEntity(
    @PrimaryKey val trackId: String,
    val provider: String,
    val syncedJson: String,
    val offsetMs: Int = 0,
    val translationJson: String? = null,
)

@Entity(tableName = "playback_history")
data class PlaybackHistoryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val trackId: String,
    val playedAt: Long,
)

@Entity(tableName = "search_history")
data class SearchHistoryEntity(
    @PrimaryKey val query: String,
    val searchedAt: Long,
)

@Entity(tableName = "radio_stations")
data class RadioStationEntity(
    @PrimaryKey val id: String,
    val name: String,
    val frequency: String,
    val description: String,
    val coverUrl: String,
    val isSaved: Boolean = false,
)

@Entity(tableName = "user_settings")
data class UserSettingsEntity(
    @PrimaryKey val id: Int = 1,
    val playbackSpeed: Float = 1.0f,
    val crossfadeSec: Int = 0,
    val gapless: Boolean = true,
    val skipSilence: Boolean = false,
    val wifiOnlyDownloads: Boolean = true,
    val reducedMotion: Boolean = false,
    val autoMixEnabled: Boolean = false,
    val karaokeEnabled: Boolean = false,
)

@Entity(tableName = "theme_settings")
data class ThemeSettingsEntity(
    @PrimaryKey val id: Int = 1,
    val themeId: String = "BURGUNDY",
)

@Entity(tableName = "account_connections")
data class AccountConnectionEntity(
    @PrimaryKey val provider: String, // youtube, spotify, lastfm, listenbrainz, discord
    val connected: Boolean,
    val displayEmail: String? = null,
    val updatedAt: Long,
)
