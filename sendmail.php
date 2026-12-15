<?php
header("Content-Type: text/plain; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = trim((string) filter_input(INPUT_POST, "name"));
    $email = trim((string) filter_input(INPUT_POST, "email"));
    $message = trim((string) filter_input(INPUT_POST, "message"));

    if ($name === "" || $message === "" || preg_match('/[\r\n]/', $name) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo "Please complete the form and try again.";
        exit;
    }

    $recipient = "owner@The9thBedroom.co.uk";
    $subject = "New contact form submission from $name";
    $email_content = "Name: $name\n";
    $email_content .= "Email: $email\n\n";
    $email_content .= "Message:\n$message\n";

    $email_headers = "From: 9TH BEDROOM <$recipient>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";

    if (mail($recipient, $subject, $email_content, $email_headers)) {
        http_response_code(200);
        echo "Thank you! Your message has been sent.";
    } else {
        http_response_code(500);
        echo "Oops! Something went wrong, and we couldn't send your message.";
    }
} else {
    http_response_code(403);
    echo "There was a problem with your submission, please try again.";
}
?>
