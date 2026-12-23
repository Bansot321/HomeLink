import supabase from '../config/supabaseConfig.js'

// ==========================================
// REGISTER
// ==========================================

export async function register(req, res) {
  try {
    const { fullName, email, phone, password, blockNumber, lotNumber } = req.body

    if (!fullName || !email || !phone || !password || !blockNumber || !lotNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all registration fields.',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      })
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
          block_number: blockNumber.trim(),
          lot_number: lotNumber.trim(),
        },
      },
    })

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(201).json({
      success: true,
      message: data.session
        ? 'Registration successful.'
        : 'Registration successful. Please check your email to confirm your account.',
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
          }
        : null,
      requiresEmailConfirmation: !data.session,
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      success: false,
      message: 'Something went wrong during registration.',
    })
  }
}

// ==========================================
// LOGIN
// ==========================================

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Something went wrong during login.',
    })
  }
}

// ==========================================
// GET CURRENT USER PROFILE
// ==========================================

export async function getCurrentUser(req, res) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      })
    }

    const token = authHeader.split(' ')[1]

    const { data: userData, error: userError } = await supabase.auth.getUser(token)

    if (userError || !userData.user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session.',
      })
    }
    const userSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    )

    const { data: profile, error: profileError } = await userSupabase
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    return res.status(200).json({
      success: true,
      user: profile,
    })
  } catch (error) {
    console.error('Get profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve resident profile.',
    })
  }
}
