Web.heading("Radon messaging")
username = Web.input("Username")
password = Web.input("Password (12+ characters)", True)
recipient = Web.input("Recipient")
message = Web.input("Message")
async def register():
    await Web.call("register", username=username.value, password=password.value)
    Web.text("Registered. Log in now.")
async def login():
    await Web.call("login", username=username.value, password=password.value)
    password.value = ""
    Web.text("Logged in")
async def send():
    await Web.call("send", recipient=recipient.value, message=message.value)
    Web.text("Sent")
def received(item):
    Web.text(item["sender"] + ": " + item["message"])
async def logout():
    await Web.call("logout")
    Web.text("Logged out")
Web.button("Register", register)
Web.button("Login", login)
Web.button("Send", send)
Web.button("Logout", logout)
Web.watch(received)
