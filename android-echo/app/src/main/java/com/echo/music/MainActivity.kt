package com.echo.music

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountCircle
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Clear
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Radio
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.echo.music.core.ui.EchoTheme
import com.echo.music.core.ui.EchoThemeId
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.delay

private enum class EchoTab(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Rounded.Home),
    EXPLORE("Explore", Icons.Rounded.Explore),
    SEARCH("Search", Icons.Rounded.Search),
    LIBRARY("Library", Icons.Rounded.LibraryMusic),
    RADIO("Radio", Icons.Rounded.Radio),
}

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    private val synthesizer = EchoAudioSynthesizer()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var activeTheme by remember { mutableStateOf(EchoThemeId.BURGUNDY) }
            EchoTheme(themeId = activeTheme) {
                EchoRootShell(
                    theme = activeTheme,
                    synthesizer = synthesizer,
                    onSelectTheme = { activeTheme = it },
                )
            }
        }
    }

    override fun onDestroy() {
        synthesizer.stop()
        super.onDestroy()
    }
}

@Composable
private fun EchoRootShell(
    theme: EchoThemeId,
    synthesizer: EchoAudioSynthesizer,
    onSelectTheme: (EchoThemeId) -> Unit,
) {
    val context = LocalContext.current
    val googleAuth = remember(context) { EchoGoogleAuth(context) }

    var currentTab by remember { mutableStateOf(EchoTab.HOME) }
    var selectedMoodChip by remember { mutableStateOf("All") }
    var searchQuery by remember { mutableStateOf("") }
    var libraryFilter by remember { mutableStateOf("Playlists") }

    var currentTrack by remember { mutableStateOf<EchoTrack>(EchoCatalog.tracks.first()) }
    var isPlaying by remember { mutableStateOf(false) }
    var progressSec by remember { mutableIntStateOf(0) }
    var showNowPlaying by remember { mutableStateOf(false) }
    var showProfileSheet by remember { mutableStateOf(false) }
    var showThemePicker by remember { mutableStateOf(false) }

    val likedIds = remember { mutableStateListOf("midnight-velvet", "obsidian-rain") }
    var googleAccount by remember { mutableStateOf(googleAuth.currentAccount(context)) }
    var authNotice by remember { mutableStateOf<String?>(null) }

    val signInLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val parsed = googleAuth.parseSignInResult(result.data)
        parsed.onSuccess { acct ->
            googleAccount = acct
            authNotice = "Signed in as ${acct.email}"
        }.onFailure { err ->
            authNotice = err.message ?: "Google Sign-In could not finish."
        }
    }

    // Drive live playback audio & timer
    LaunchedEffect(isPlaying, currentTrack.id) {
        if (isPlaying) {
            synthesizer.start(currentTrack.baseFreqHz, currentTrack.bpm)
            while (isPlaying) {
                delay(1000L)
                if (progressSec + 1 >= currentTrack.durationSec) {
                    val idx = EchoCatalog.tracks.indexOfFirst { it.id == currentTrack.id }
                    val next = EchoCatalog.tracks[(idx + 1) % EchoCatalog.tracks.size]
                    currentTrack = next
                    progressSec = 0
                } else {
                    progressSec += 1
                }
            }
        } else {
            synthesizer.stop()
        }
    }

    DisposableEffect(Unit) {
        onDispose { synthesizer.stop() }
    }

    fun playTrack(track: EchoTrack) {
        if (currentTrack.id == track.id) {
            isPlaying = !isPlaying
        } else {
            currentTrack = track
            progressSec = 0
            isPlaying = true
        }
    }

    fun skip(delta: Int) {
        val idx = EchoCatalog.tracks.indexOfFirst { it.id == currentTrack.id }.coerceAtLeast(0)
        val nextIdx = (idx + delta + EchoCatalog.tracks.size) % EchoCatalog.tracks.size
        currentTrack = EchoCatalog.tracks[nextIdx]
        progressSec = 0
        isPlaying = true
    }

    fun toggleLike(trackId: String) {
        if (likedIds.contains(trackId)) likedIds.remove(trackId) else likedIds.add(trackId)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(theme.surface.copy(alpha = 0.85f), theme.background, Color(0xFF050306)),
                ),
            ),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding(),
        ) {
            // Persistent Echo Top Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    EchoWaveformLogo(accent = theme.accent)
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = "Echo",
                        color = Color.White,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconButton(
                        onClick = { showThemePicker = true },
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.08f)),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Palette,
                            contentDescription = "Choose theme",
                            tint = theme.accent,
                            modifier = Modifier.size(19.dp),
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(theme.accent, theme.accentSecondary)))
                            .border(1.dp, Color.White.copy(alpha = 0.25f), CircleShape)
                            .clickable { showProfileSheet = true },
                        contentAlignment = Alignment.Center,
                    ) {
                        val initial = googleAccount?.displayName?.firstOrNull()?.uppercase() ?: "E"
                        Text(
                            text = initial,
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }

            // Main tab viewport
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) {
                when (currentTab) {
                    EchoTab.HOME -> HomeScreen(
                        theme = theme,
                        selectedMood = selectedMoodChip,
                        currentTrackId = currentTrack.id,
                        isPlaying = isPlaying,
                        likedIds = likedIds,
                        onSelectMood = { selectedMoodChip = it },
                        onPlayTrack = ::playTrack,
                        onToggleLike = ::toggleLike,
                    )
                    EchoTab.EXPLORE -> ExploreScreen(
                        theme = theme,
                        onSelectCategory = { cat ->
                            selectedMoodChip = if (EchoCatalog.moodChips.contains(cat)) cat else "All"
                            currentTab = EchoTab.HOME
                            val match = EchoCatalog.tracks.firstOrNull { it.mood.equals(cat, ignoreCase = true) }
                                ?: EchoCatalog.tracks.first()
                            playTrack(match)
                        },
                    )
                    EchoTab.SEARCH -> SearchScreen(
                        theme = theme,
                        query = searchQuery,
                        onQueryChange = { searchQuery = it },
                        currentTrackId = currentTrack.id,
                        isPlaying = isPlaying,
                        onPlayTrack = ::playTrack,
                    )
                    EchoTab.LIBRARY -> LibraryScreen(
                        theme = theme,
                        filter = libraryFilter,
                        onFilterChange = { libraryFilter = it },
                        likedIds = likedIds,
                        googleAccount = googleAccount,
                        onOpenGoogleSignIn = { showProfileSheet = true },
                        onPlayTrack = ::playTrack,
                    )
                    EchoTab.RADIO -> RadioScreen(
                        theme = theme,
                        currentTrackId = currentTrack.id,
                        isPlaying = isPlaying,
                        onPlayStation = { station ->
                            val seed = EchoCatalog.tracks.firstOrNull { it.id == station.seedTrackId }
                                ?: EchoCatalog.tracks.first()
                            playTrack(seed)
                        },
                    )
                }
            }
        }

        // Bottom floating Mini-Player + 32dp Pill Navigation
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 12.dp, vertical = 10.dp)
                .fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            MiniPlayerBar(
                track = currentTrack,
                isPlaying = isPlaying,
                progressRatio = (progressSec.toFloat() / currentTrack.durationSec.coerceAtLeast(1)).coerceIn(0f, 1f),
                theme = theme,
                onTogglePlay = { isPlaying = !isPlaying },
                onNext = { skip(1) },
                onOpenFullPlayer = { showNowPlaying = true },
            )

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(72.dp)
                    .clip(RoundedCornerShape(32.dp))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(32.dp)),
                color = Color(0xF012151C),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    EchoTab.entries.forEach { tab ->
                        val selected = tab == currentTab
                        val tint by animateColorAsState(
                            targetValue = if (selected) theme.accent else Color(0xFFB4BEC9),
                            label = "tabTint",
                        )
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(28.dp))
                                .background(if (selected) Color(0xFF242934) else Color.Transparent)
                                .clickable { currentTab = tab }
                                .padding(vertical = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = tint,
                                modifier = Modifier.size(22.dp),
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = tab.label,
                                color = if (selected) Color.White else Color(0xFFC0C9D4),
                                fontSize = 11.sp,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            )
                        }
                    }
                }
            }
        }

        // Full Now Playing Sheet
        if (showNowPlaying) {
            NowPlayingSheet(
                track = currentTrack,
                isPlaying = isPlaying,
                isLiked = likedIds.contains(currentTrack.id),
                progressSec = progressSec,
                theme = theme,
                onSeek = { progressSec = it },
                onTogglePlay = { isPlaying = !isPlaying },
                onPrev = { skip(-1) },
                onNext = { skip(1) },
                onToggleLike = { toggleLike(currentTrack.id) },
                onClose = { showNowPlaying = false },
            )
        }

        // Profile & Google Sign-In Sheet
        if (showProfileSheet) {
            ProfileAccountSheet(
                theme = theme,
                account = googleAccount,
                likedCount = likedIds.size,
                authNotice = authNotice,
                hasOAuthConfigured = googleAuth.hasOAuthClientConfigured,
                onSignIn = {
                    authNotice = null
                    signInLauncher.launch(googleAuth.signInIntent())
                },
                onSignOut = {
                    googleAuth.signOut {
                        googleAccount = null
                        authNotice = "Signed out."
                    }
                },
                onOpenYouTubeMusic = {
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://music.youtube.com"))
                    context.startActivity(intent)
                },
                onOpenThemePicker = {
                    showProfileSheet = false
                    showThemePicker = true
                },
                onClose = { showProfileSheet = false },
            )
        }

        // Theme Picker Sheet
        if (showThemePicker) {
            ThemePickerSheet(
                activeTheme = theme,
                onSelect = {
                    onSelectTheme(it)
                    showThemePicker = false
                },
                onClose = { showThemePicker = false },
            )
        }
    }
}

@Composable
private fun EchoWaveformLogo(accent: Color) {
    Canvas(modifier = Modifier.size(width = 28.dp, height = 24.dp)) {
        val barWidth = size.width / 6.5f
        val heights = listOf(0.45f, 0.95f, 0.68f, 0.36f)
        heights.forEachIndexed { i, frac ->
            val h = size.height * frac
            val x = i * (barWidth * 1.55f)
            val y = (size.height - h) / 2f
            drawRoundRect(
                color = if (i == 1) accent else Color.White,
                topLeft = Offset(x, y),
                size = Size(barWidth, h),
                cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f),
            )
        }
    }
}

@Composable
private fun HomeScreen(
    theme: EchoThemeId,
    selectedMood: String,
    currentTrackId: String,
    isPlaying: Boolean,
    likedIds: List<String>,
    onSelectMood: (String) -> Unit,
    onPlayTrack: (EchoTrack) -> Unit,
    onToggleLike: (String) -> Unit,
) {
    val filteredTracks = if (selectedMood == "All" || selectedMood == "Podcasts") {
        EchoCatalog.tracks
    } else {
        EchoCatalog.tracks.filter { it.mood.equals(selectedMood, ignoreCase = true) }.ifEmpty { EchoCatalog.tracks }
    }

    LazyColumn(
        contentPadding = PaddingValues(bottom = 176.dp, start = 16.dp, end = 16.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(EchoCatalog.moodChips) { chip ->
                    val active = chip == selectedMood
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(if (active) theme.accent else Color.White.copy(alpha = 0.08f))
                            .border(1.dp, Color.White.copy(alpha = if (active) 0.25f else 0.10f), RoundedCornerShape(50))
                            .clickable { onSelectMood(chip) }
                            .padding(horizontal = 16.dp, vertical = 9.dp),
                    ) {
                        Text(
                            text = chip,
                            color = if (active) theme.onAccent else Color(0xFFD1D7E0),
                            fontSize = 13.sp,
                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                        )
                    }
                }
            }
        }

        item {
            Text(
                text = "Recently played",
                color = Color.White,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
            )
        }

        items(filteredTracks, key = { it.id }) { track ->
            TrackRowCard(
                track = track,
                isCurrent = track.id == currentTrackId,
                isPlaying = isPlaying,
                isLiked = likedIds.contains(track.id),
                theme = theme,
                onClick = { onPlayTrack(track) },
                onToggleLike = { onToggleLike(track.id) },
            )
        }

        item {
            Text(
                text = "Find Your Mood",
                color = Color.White,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(top = 6.dp),
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                items(EchoCatalog.moods) { mood ->
                    Box(
                        modifier = Modifier
                            .size(width = 140.dp, height = 132.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(Brush.linearGradient(listOf(mood.startColor, mood.endColor)))
                            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(22.dp))
                            .clickable { onSelectMood(mood.title) }
                            .padding(14.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.GraphicEq,
                            contentDescription = null,
                            tint = Color.White.copy(alpha = 0.8f),
                            modifier = Modifier.align(Alignment.TopEnd).size(20.dp),
                        )
                        Column(modifier = Modifier.align(Alignment.BottomStart)) {
                            Text(mood.title, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                            Text(mood.subtitle, color = Color.White.copy(alpha = 0.78f), fontSize = 11.sp)
                        }
                    }
                }
            }
        }

        item {
            Text(
                text = "Today's biggest hits",
                color = Color.White,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(top = 6.dp),
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                items(EchoCatalog.tracks) { track ->
                    Column(
                        modifier = Modifier
                            .width(152.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(Color.White.copy(alpha = 0.05f))
                            .border(1.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(22.dp))
                            .clickable { onPlayTrack(track) }
                            .padding(10.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(132.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.linearGradient(listOf(Color(track.accentHex), Color(0xFF160B10)))),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Rounded.MusicNote, contentDescription = null, tint = Color.White.copy(alpha = 0.85f), modifier = Modifier.size(36.dp))
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(track.title, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${track.artist} · Single", color = Color(0xFF9AA6B5), fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}

@Composable
private fun ExploreScreen(theme: EchoThemeId, onSelectCategory: (String) -> Unit) {
    val rows = remember { EchoCatalog.exploreCategories.chunked(2) }
    LazyColumn(
        contentPadding = PaddingValues(bottom = 176.dp, start = 16.dp, end = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Explore", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Text("Pick a channel to tune your session.", color = Color(0xFF9AA6B5), fontSize = 13.sp)
        }
        items(rows) { pair ->
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                pair.forEach { card ->
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .height(92.dp)
                            .clip(RoundedCornerShape(20.dp))
                            .background(Color(0xFF120C10))
                            .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(20.dp))
                            .clickable { onSelectCategory(card.title) },
                    ) {
                        Box(
                            modifier = Modifier
                                .width(12.dp)
                                .fillMaxHeight()
                                .background(card.startColor),
                        )
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxHeight()
                                .padding(horizontal = 12.dp, vertical = 12.dp),
                            verticalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(card.title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            Column {
                                Text(card.subtitle, color = Color(0xFFB4BEC9), fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Spacer(modifier = Modifier.height(6.dp))
                                Box(
                                    modifier = Modifier
                                        .width(36.dp)
                                        .height(3.dp)
                                        .clip(RoundedCornerShape(2.dp))
                                        .background(card.startColor),
                                )
                            }
                        }
                    }
                }
                if (pair.size == 1) Spacer(modifier = Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun SearchScreen(
    theme: EchoThemeId,
    query: String,
    onQueryChange: (String) -> Unit,
    currentTrackId: String,
    isPlaying: Boolean,
    onPlayTrack: (EchoTrack) -> Unit,
) {
    val results = if (query.isBlank()) {
        EchoCatalog.tracks
    } else {
        EchoCatalog.tracks.filter {
            it.title.contains(query, true) ||
                it.artist.contains(query, true) ||
                it.genre.contains(query, true) ||
                it.mood.contains(query, true) ||
                it.lyrics.any { line -> line.contains(query, true) }
        }
    }

    LazyColumn(
        contentPadding = PaddingValues(bottom = 176.dp, start = 16.dp, end = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Search", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(
                value = query,
                onValueChange = onQueryChange,
                singleLine = true,
                placeholder = { Text("Artists, Songs, Lyrics and More", color = Color(0xFF9AA6B5)) },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = theme.accent) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { onQueryChange("") }) {
                            Icon(Icons.Rounded.Clear, contentDescription = "Clear search", tint = Color.White)
                        }
                    }
                },
                shape = RoundedCornerShape(24.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = theme.accent,
                    unfocusedBorderColor = Color.White.copy(alpha = 0.14f),
                    focusedTextColor = Color.White,
                    unfocusedTextColor = Color.White,
                    focusedContainerColor = Color.White.copy(alpha = 0.06f),
                    unfocusedContainerColor = Color.White.copy(alpha = 0.05f),
                ),
                modifier = Modifier.fillMaxWidth(),
            )
        }

        if (results.isEmpty()) {
            item {
                Text(
                    text = "No matching songs or lyrics found for \"$query\".",
                    color = Color(0xFF9AA6B5),
                    fontSize = 14.sp,
                    modifier = Modifier.padding(vertical = 24.dp),
                )
            }
        } else {
            items(results, key = { it.id }) { track ->
                TrackRowCard(
                    track = track,
                    isCurrent = track.id == currentTrackId,
                    isPlaying = isPlaying,
                    isLiked = false,
                    theme = theme,
                    onClick = { onPlayTrack(track) },
                    onToggleLike = {},
                )
            }
        }
    }
}

@Composable
private fun LibraryScreen(
    theme: EchoThemeId,
    filter: String,
    onFilterChange: (String) -> Unit,
    likedIds: List<String>,
    googleAccount: ConnectedGoogleAccount?,
    onOpenGoogleSignIn: () -> Unit,
    onPlayTrack: (EchoTrack) -> Unit,
) {
    val chips = listOf("Playlists", "Liked", "Offline")
    LazyColumn(
        contentPadding = PaddingValues(bottom = 176.dp, start = 16.dp, end = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Text("Library", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(chips) { chip ->
                    val active = chip == filter
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(if (active) theme.accent else Color.White.copy(alpha = 0.08f))
                            .clickable { onFilterChange(chip) }
                            .padding(horizontal = 16.dp, vertical = 8.dp),
                    ) {
                        Text(chip, color = if (active) theme.onAccent else Color(0xFFD1D7E0), fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        // Google account / YouTube Music sync banner
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Color.White.copy(alpha = 0.06f))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(22.dp))
                    .clickable(onClick = onOpenGoogleSignIn)
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                    Icon(Icons.Rounded.AccountCircle, contentDescription = null, tint = theme.accent, modifier = Modifier.size(34.dp))
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = googleAccount?.displayName ?: "Sign in with Google",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Text(
                            text = googleAccount?.email ?: "Connect YouTube Music playlists (read-only)",
                            color = Color(0xFF9AA6B5),
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
                Text(
                    text = if (googleAccount != null) "Manage" else "Sign in",
                    color = theme.accent,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }

        if (filter == "Playlists") {
            items(EchoCatalog.defaultPlaylists) { pl ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(22.dp))
                        .background(Color.White.copy(alpha = 0.05f))
                        .border(1.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(22.dp))
                        .clickable {
                            val first = EchoCatalog.tracks.firstOrNull { it.id == pl.trackIds.firstOrNull() }
                            if (first != null) onPlayTrack(first)
                        }
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Brush.linearGradient(listOf(pl.accentColor, Color(0xFF140A0E)))),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Rounded.LibraryMusic, contentDescription = null, tint = Color.White)
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text(pl.name, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                        Text("${pl.trackIds.size} tracks · ${pl.owner}", color = Color(0xFF9AA6B5), fontSize = 12.sp)
                    }
                }
            }
        } else {
            val list = if (filter == "Liked") {
                EchoCatalog.tracks.filter { likedIds.contains(it.id) }
            } else {
                EchoCatalog.tracks.take(4)
            }
            items(list, key = { it.id }) { track ->
                TrackRowCard(
                    track = track,
                    isCurrent = false,
                    isPlaying = false,
                    isLiked = likedIds.contains(track.id),
                    theme = theme,
                    onClick = { onPlayTrack(track) },
                    onToggleLike = {},
                )
            }
        }
    }
}

@Composable
private fun RadioScreen(
    theme: EchoThemeId,
    currentTrackId: String,
    isPlaying: Boolean,
    onPlayStation: (EchoRadioStation) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(bottom = 176.dp, start = 16.dp, end = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Text("Radio", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Text("Endless mood channels tuned to your active neon frequency.", color = Color(0xFF9AA6B5), fontSize = 13.sp)
        }
        items(EchoCatalog.stations, key = { it.id }) { station ->
            val active = station.seedTrackId == currentTrackId && isPlaying
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(24.dp))
                    .background(Brush.linearGradient(listOf(station.accentColor.copy(alpha = 0.28f), Color(0xFF10080C))))
                    .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(24.dp))
                    .clickable { onPlayStation(station) }
                    .padding(16.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(station.frequency, color = station.accentColor, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(station.title, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(station.description, color = Color(0xFFC5CDD8), fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("${station.rotationCount} tracks in rotation", color = Color(0xFF9AA6B5), fontSize = 11.sp)
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(CircleShape)
                            .background(theme.accent),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = if (active) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                            contentDescription = if (active) "Pause ${station.title}" else "Play ${station.title}",
                            tint = theme.onAccent,
                            modifier = Modifier.size(26.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun TrackRowCard(
    track: EchoTrack,
    isCurrent: Boolean,
    isPlaying: Boolean,
    isLiked: Boolean,
    theme: EchoThemeId,
    onClick: () -> Unit,
    onToggleLike: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(if (isCurrent) theme.accent.copy(alpha = 0.14f) else Color.White.copy(alpha = 0.04f))
            .border(1.dp, if (isCurrent) theme.accent.copy(alpha = 0.45f) else Color.White.copy(alpha = 0.08f), RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
            .padding(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .size(50.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(Brush.linearGradient(listOf(Color(track.accentHex), Color(0xFF140A0E)))),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = if (isCurrent && isPlaying) Icons.Rounded.GraphicEq else Icons.Rounded.MusicNote,
                contentDescription = null,
                tint = Color.White,
            )
        }
        Spacer(modifier = Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(track.title, color = if (isCurrent) theme.accent else Color.White, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("${track.artist} · ${track.genre}", color = Color(0xFF9AA6B5), fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Text(formatDuration(track.durationSec), color = Color(0xFF9AA6B5), fontSize = 11.sp)
        IconButton(onClick = onToggleLike, modifier = Modifier.size(34.dp)) {
            Icon(
                imageVector = if (isLiked) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                contentDescription = if (isLiked) "Unlike track" else "Like track",
                tint = if (isLiked) theme.accent else Color(0xFF9AA6B5),
                modifier = Modifier.size(18.dp),
            )
        }
    }
}

@Composable
private fun MiniPlayerBar(
    track: EchoTrack,
    isPlaying: Boolean,
    progressRatio: Float,
    theme: EchoThemeId,
    onTogglePlay: () -> Unit,
    onNext: () -> Unit,
    onOpenFullPlayer: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(Color(0xF21A0E14))
            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(24.dp))
            .clickable(onClick = onOpenFullPlayer),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Brush.linearGradient(listOf(Color(track.accentHex), Color(0xFF140A0E)))),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Rounded.MusicNote, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
            }
            Spacer(modifier = Modifier.width(10.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(track.title, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(track.artist, color = Color(0xFFB4BEC9), fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            IconButton(onClick = onTogglePlay, modifier = Modifier.size(36.dp)) {
                Icon(
                    imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                    contentDescription = if (isPlaying) "Pause" else "Play",
                    tint = Color.White,
                )
            }
            IconButton(onClick = onNext, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Rounded.SkipNext, contentDescription = "Next track", tint = Color.White)
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(2.5.dp)
                .background(Color.White.copy(alpha = 0.08f)),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(progressRatio)
                    .fillMaxHeight()
                    .background(theme.accent),
            )
        }
    }
}

@Composable
private fun NowPlayingSheet(
    track: EchoTrack,
    isPlaying: Boolean,
    isLiked: Boolean,
    progressSec: Int,
    theme: EchoThemeId,
    onSeek: (Int) -> Unit,
    onTogglePlay: () -> Unit,
    onPrev: () -> Unit,
    onNext: () -> Unit,
    onToggleLike: () -> Unit,
    onClose: () -> Unit,
) {
    val activeLyricIndex = ((progressSec / 6) % track.lyrics.size.coerceAtLeast(1))
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.92f))
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(20.dp),
    ) {
        Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Now Playing", color = Color(0xFFB4BEC9), fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                IconButton(onClick = onClose) {
                    Icon(Icons.Rounded.Close, contentDescription = "Close player", tint = Color.White)
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(250.dp)
                    .clip(RoundedCornerShape(28.dp))
                    .background(Brush.linearGradient(listOf(Color(track.accentHex), Color(0xFF12070C))))
                    .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(28.dp)),
                contentAlignment = Alignment.Center,
            ) {
                EchoWaveformLogo(accent = Color.White)
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(track.title, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                        Text("${track.artist} · ${track.album}", color = Color(0xFFB4BEC9), fontSize = 13.sp)
                    }
                    IconButton(onClick = onToggleLike) {
                        Icon(
                            imageVector = if (isLiked) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                            contentDescription = "Toggle like",
                            tint = if (isLiked) theme.accent else Color.White,
                        )
                    }
                }

                Slider(
                    value = progressSec.toFloat(),
                    onValueChange = { onSeek(it.toInt()) },
                    valueRange = 0f..track.durationSec.toFloat().coerceAtLeast(1f),
                    colors = SliderDefaults.colors(thumbColor = theme.accent, activeTrackColor = theme.accent),
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(formatDuration(progressSec), color = Color(0xFF9AA6B5), fontSize = 11.sp)
                    Text(formatDuration(track.durationSec), color = Color(0xFF9AA6B5), fontSize = 11.sp)
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onPrev, modifier = Modifier.size(52.dp)) {
                    Icon(Icons.Rounded.SkipPrevious, contentDescription = "Previous", tint = Color.White, modifier = Modifier.size(34.dp))
                }
                Spacer(modifier = Modifier.width(18.dp))
                Box(
                    modifier = Modifier
                        .size(68.dp)
                        .clip(CircleShape)
                        .background(theme.accent)
                        .clickable(onClick = onTogglePlay),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = if (isPlaying) "Pause" else "Play",
                        tint = theme.onAccent,
                        modifier = Modifier.size(36.dp),
                    )
                }
                Spacer(modifier = Modifier.width(18.dp))
                IconButton(onClick = onNext, modifier = Modifier.size(52.dp)) {
                    Icon(Icons.Rounded.SkipNext, contentDescription = "Next", tint = Color.White, modifier = Modifier.size(34.dp))
                }
            }

            // Synced lyrics preview card
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Color.White.copy(alpha = 0.06f))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(22.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text("LYRICS", color = theme.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                track.lyrics.forEachIndexed { idx, line ->
                    Text(
                        text = line,
                        color = if (idx == activeLyricIndex) Color.White else Color.White.copy(alpha = 0.45f),
                        fontSize = if (idx == activeLyricIndex) 14.sp else 12.sp,
                        fontWeight = if (idx == activeLyricIndex) FontWeight.Bold else FontWeight.Normal,
                    )
                }
            }
        }
    }
}

@Composable
private fun ProfileAccountSheet(
    theme: EchoThemeId,
    account: ConnectedGoogleAccount?,
    likedCount: Int,
    authNotice: String?,
    hasOAuthConfigured: Boolean,
    onSignIn: () -> Unit,
    onSignOut: () -> Unit,
    onOpenYouTubeMusic: () -> Unit,
    onOpenThemePicker: () -> Unit,
    onClose: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.72f))
            .clickable(onClick = onClose),
        contentAlignment = Alignment.BottomCenter,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
                .background(Color(0xFF140C10))
                .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
                .clickable(enabled = false) {}
                .navigationBarsPadding()
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(account?.displayName ?: "Echo Listener", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    Text(account?.email ?: "Personal listener · v${BuildConfig.VERSION_NAME}", color = Color(0xFF9AA6B5), fontSize = 12.sp)
                }
                IconButton(onClick = onClose) {
                    Icon(Icons.Rounded.Close, contentDescription = "Close profile", tint = Color.White)
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatChip("Liked", "$likedCount", Modifier.weight(1f))
                StatChip("Playlists", "${EchoCatalog.defaultPlaylists.size}", Modifier.weight(1f))
                StatChip("Stations", "${EchoCatalog.stations.size}", Modifier.weight(1f))
            }

            if (authNotice != null) {
                Text(
                    text = authNotice,
                    color = Color(0xFFFDA4AF),
                    fontSize = 12.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x33D72E5A))
                        .padding(10.dp),
                )
            }

            if (account == null) {
                Button(
                    onClick = onSignIn,
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color(0xFF1F1F1F)),
                    shape = RoundedCornerShape(50),
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                ) {
                    Icon(Icons.Rounded.AccountCircle, contentDescription = null, modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Sign in with Google", fontWeight = FontWeight.SemiBold)
                }
                if (!hasOAuthConfigured) {
                    Text(
                        text = "Tip: Add your Google Cloud OAuth Client ID and release SHA-1 in GitHub Secrets to activate live YouTube playlist sync inside this APK.",
                        color = Color(0xFF9AA6B5),
                        fontSize = 11.sp,
                    )
                }
            } else {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onOpenYouTubeMusic,
                        colors = ButtonDefaults.buttonColors(containerColor = theme.accent, contentColor = theme.onAccent),
                        shape = RoundedCornerShape(50),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("YouTube Music")
                    }
                    OutlinedButton(
                        onClick = onSignOut,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Sign out", color = Color.White)
                    }
                }
            }

            OutlinedButton(
                onClick = onOpenThemePicker,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(Icons.Rounded.Palette, contentDescription = null, tint = theme.accent, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Theme: ${theme.displayName}", color = Color.White)
            }
        }
    }
}

@Composable
private fun StatChip(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(16.dp))
            .padding(vertical = 10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(value, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
        Text(label, color = Color(0xFF9AA6B5), fontSize = 11.sp)
    }
}

@Composable
private fun ThemePickerSheet(
    activeTheme: EchoThemeId,
    onSelect: (EchoThemeId) -> Unit,
    onClose: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.72f))
            .clickable(onClick = onClose),
        contentAlignment = Alignment.BottomCenter,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
                .background(Color(0xFF140C10))
                .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
                .navigationBarsPadding()
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text("Choose Theme", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            EchoThemeId.entries.forEach { option ->
                val selected = option == activeTheme
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(if (selected) Color.White.copy(alpha = 0.12f) else Color.White.copy(alpha = 0.04f))
                        .clickable { onSelect(option) }
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(22.dp)
                                .clip(CircleShape)
                                .background(Brush.linearGradient(listOf(option.accent, option.accentSecondary))),
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(option.displayName, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                    }
                    if (selected) Icon(Icons.Rounded.Check, contentDescription = null, tint = option.accent)
                }
            }
        }
    }
}
