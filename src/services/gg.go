package services

import "os"

// Google Client ID từ biến môi trường
var GoogleClientID = os.Getenv("GOOGLE_CLIENT_ID")
