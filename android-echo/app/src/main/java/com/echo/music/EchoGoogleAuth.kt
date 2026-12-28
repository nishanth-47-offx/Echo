package com.echo.music

import android.content.Context
import android.content.Intent
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.Scope

data class ConnectedGoogleAccount(
    val displayName: String,
    val email: String,
    val photoUrl: String?,
)

/**
 * Handles native Google Sign-In on Android with optional read-only YouTube scope.
 * Never hardcodes OAuth secrets or writes tokens to disk.
 */
class EchoGoogleAuth(context: Context) {
    private val youtubeReadOnlyScope = Scope("https://www.googleapis.com/auth/youtube.readonly")

    val hasOAuthClientConfigured: Boolean =
        BuildConfig.YOUTUBE_OAUTH_CLIENT_ID.isNotBlank() &&
            !BuildConfig.YOUTUBE_OAUTH_CLIENT_ID.startsWith("CHANGE_ME")

    private val client: GoogleSignInClient by lazy {
        val builder = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestEmail()
            .requestScopes(youtubeReadOnlyScope)

        if (hasOAuthClientConfigured) {
            builder.requestIdToken(BuildConfig.YOUTUBE_OAUTH_CLIENT_ID)
        }
        GoogleSignIn.getClient(context, builder.build())
    }

    fun currentAccount(context: Context): ConnectedGoogleAccount? {
        return GoogleSignIn.getLastSignedInAccount(context)?.toModel()
    }

    fun signInIntent(): Intent = client.signInIntent

    fun parseSignInResult(data: Intent?): Result<ConnectedGoogleAccount> {
        return try {
            val task = GoogleSignIn.getSignedInAccountFromIntent(data)
            val account = task.getResult(ApiException::class.java)
            Result.success(account.toModel())
        } catch (err: ApiException) {
            val msg = when (err.statusCode) {
                10 -> "Google Sign-In needs your app SHA-1 and OAuth Client ID registered in Google Cloud Console."
                12501 -> "Sign-in cancelled."
                else -> "Google Sign-In error (${err.statusCode}). Please check your Google Cloud OAuth setup."
            }
            Result.failure(IllegalStateException(msg, err))
        } catch (err: Exception) {
            Result.failure(err)
        }
    }

    fun signOut(onDone: () -> Unit) {
        client.signOut().addOnCompleteListener { onDone() }
    }

    private fun GoogleSignInAccount.toModel(): ConnectedGoogleAccount = ConnectedGoogleAccount(
        displayName = displayName?.takeIf { it.isNotBlank() } ?: "Echo Listener",
        email = email.orEmpty(),
        photoUrl = photoUrl?.toString(),
    )
}
