package com.echo.music

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.compose.material.icons.rounded.Radio
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.echo.music.core.ui.EchoTheme
import com.echo.music.core.ui.EchoThemeId
import dagger.hilt.android.AndroidEntryPoint

private enum class EchoTab(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Rounded.Home),
    EXPLORE("Explore", Icons.Rounded.Explore),
    SEARCH("Search", Icons.Rounded.Search),
    LIBRARY("Library", Icons.Rounded.LibraryMusic),
    RADIO("Radio", Icons.Rounded.Radio),
}

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var activeTheme by remember { mutableStateOf(EchoThemeId.BURGUNDY) }
            EchoTheme(themeId = activeTheme) {
                EchoRootShell(
                    theme = activeTheme,
                    onCycleTheme = {
                        activeTheme = when (activeTheme) {
                            EchoThemeId.BURGUNDY -> EchoThemeId.CORAL
                            EchoThemeId.CORAL -> EchoThemeId.MINT
                            EchoThemeId.MINT -> EchoThemeId.BURGUNDY
                        }
                    },
                )
            }
        }
    }
}

@Composable
private fun EchoRootShell(
    theme: EchoThemeId,
    onCycleTheme: () -> Unit,
) {
    var currentTab by remember { mutableStateOf(EchoTab.HOME) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(theme.background),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Persistent Echo Top Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Echo",
                    color = Color.White,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                )
                IconButton(onClick = onCycleTheme) {
                    Text(
                        text = "Theme",
                        color = theme.accent,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }

            // Tab stage placeholder routing to feature-* modules
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "${currentTab.label} · Echo (${theme.displayName})",
                    color = Color(0xFFB4BEC9),
                    fontSize = 16.sp,
                )
            }
        }

        // Floating 32dp pill bottom navigation (Home | Explore | Search | Library | Radio)
        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 12.dp, vertical = 12.dp)
                .fillMaxWidth()
                .height(74.dp)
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
                            .padding(vertical = 8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        IconButton(onClick = { currentTab = tab }, modifier = Modifier.height(26.dp)) {
                            Icon(imageVector = tab.icon, contentDescription = tab.label, tint = tint)
                        }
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
}
