{
  "rules": {
    ".read": false,
    ".write": false,
    "config": {
      ".read": "auth != null",
      ".write": false,
      "king": {
        ".validate": "newData.isString() && newData.val().length >= 6 && newData.val().length <= 128"
      },
      "$other": {
        ".validate": false
      }
    },
    "king": {
      ".read": "auth != null",
      ".write": false,
      "protect": {
        ".write": "auth != null && root.child('config').child('king').exists() && root.child('config').child('king').val() == auth.uid",
        ".validate": "newData.isBoolean()"
      },
      "$other": {
        ".validate": false
      }
    },
    "names": {
      "$uid": {
        ".read": "auth != null",
        ".write": "auth != null && auth.uid == $uid && !data.exists()",
        ".validate": "newData.isString() && newData.val().matches(/^[A-Za-z0-9_]{3,16}$/) && newData.parent().parent().child('unames').child(newData.val().toLowerCase()).val() == auth.uid"
      }
    },
    "unames": {
      "$name": {
        ".read": "auth != null",
        ".write": "auth != null && (!data.exists() || data.val() == auth.uid) && newData.val() == auth.uid",
        ".validate": "$name.matches(/^[a-z0-9_]{3,16}$/)"
      }
    },
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid",
        "rooms": {
          "$rid": {
            ".validate": "newData.hasChildren(['n','c','t'])",
            "n": {
              ".validate": "newData.isString() && newData.val().length <= 32"
            },
            "c": {
              ".validate": "newData.isString() && newData.val().length <= 11"
            },
            "t": {
              ".validate": "newData.isNumber()"
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "$other": {
          ".validate": false
        }
      }
    },
    "codes": {
      "$code": {
        ".read": "auth != null",
        ".write": "auth != null && ((!data.exists() && newData.isString() && newData.parent().parent().child('rooms').child(newData.val()).child('meta/owner').val() == auth.uid && newData.parent().parent().child('rooms').child(newData.val()).child('meta/code').val() == $code) || (data.exists() && !newData.exists() && root.child('rooms').child(data.val()).child('meta/owner').val() == auth.uid))",
        ".validate": "$code.matches(/^ISLAND-[A-Z0-9]{4}$/)"
      }
    },
    "lobby": {
      ".read": "auth != null",
      ".indexOn": [
        "kind"
      ],
      "$rid": {
        ".write": "auth != null && ((newData.exists() && newData.parent().parent().child('rooms').child($rid).child('meta/owner').val() == auth.uid && (newData.parent().parent().child('rooms').child($rid).child('meta/kind').val() == 'private' || !data.exists())) || (!newData.exists() && root.child('rooms').child($rid).child('meta/owner').val() == auth.uid && root.child('rooms').child($rid).child('meta/kind').val() == 'private'))",
        ".validate": "newData.hasChildren(['name','world','max','kind','ownerName'])",
        "name": {
          ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 32"
        },
        "world": {
          ".validate": "newData.isString() && newData.val().matches(/^(island|ice|ember|wilds|sky)$/)"
        },
        "max": {
          ".validate": "newData.isNumber() && newData.val() >= 2 && newData.val() <= 20"
        },
        "kind": {
          ".validate": "newData.val() == newData.parent().parent().parent().child('rooms').child($rid).child('meta/kind').val()"
        },
        "ownerName": {
          ".validate": "newData.isString() && newData.val().length <= 16"
        },
        "$other": {
          ".validate": false
        },
        "owner": {
          ".validate": "newData.isString() && newData.val() == newData.parent().parent().parent().child('rooms').child($rid).child('meta/owner').val()"
        }
      }
    },
    "rooms": {
      "$rid": {
        ".write": "auth != null && !newData.exists() && data.child('meta/owner').val() == auth.uid && data.child('meta/kind').val() == 'private'",
        "meta": {
          ".read": "auth != null",
          ".write": "auth != null && ((!data.exists() && newData.child('owner').val() == auth.uid && newData.child('status').val() == 'open') || (data.exists() && newData.exists() && data.child('owner').val() == auth.uid && data.child('kind').val() == 'private'))",
          ".validate": "newData.hasChildren(['name','code','owner','ownerName','world','seed','max','pub','kind','status','created'])",
          "name": {
            ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 32"
          },
          "code": {
            ".validate": "newData.isString() && newData.val().matches(/^ISLAND-[A-Z0-9]{4}$/) && (!data.exists() || newData.val() == data.val())"
          },
          "owner": {
            ".validate": "newData.isString() && (!data.exists() || newData.val() == data.val() || newData.parent().parent().child('members').child(newData.val()).exists())"
          },
          "ownerName": {
            ".validate": "newData.isString() && newData.val().length <= 16"
          },
          "world": {
            ".validate": "newData.isString() && newData.val().matches(/^(island|ice|ember|wilds|sky)$/) && (!data.exists() || newData.val() == data.val())"
          },
          "seed": {
            ".validate": "newData.isNumber() && (!data.exists() || newData.val() == data.val())"
          },
          "max": {
            ".validate": "newData.isNumber() && newData.val() >= 2 && newData.val() <= 20"
          },
          "pub": {
            ".validate": "newData.isBoolean()"
          },
          "kind": {
            ".validate": "(newData.val() == 'private' || newData.val() == 'everyone') && (!data.exists() || newData.val() == data.val())"
          },
          "status": {
            ".validate": "newData.val() == 'open' || newData.val() == 'closed'"
          },
          "created": {
            ".validate": "newData.isNumber() && ((!data.exists() && newData.val() == now) || (data.exists() && newData.val() == data.val()))"
          },
          "$other": {
            ".validate": false
          }
        },
        "members": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$uid": {
            ".write": "auth != null && ((auth.uid == $uid && newData.exists() && !root.child('rooms').child($rid).child('bans').child($uid).exists() && (newData.parent().parent().child('meta/status').val() == 'open' || newData.parent().parent().child('meta/owner').val() == auth.uid)) || (auth.uid == $uid && !newData.exists()) || (!newData.exists() && (root.child('rooms').child($rid).child('meta/owner').val() == auth.uid && root.child('rooms').child($rid).child('meta/kind').val() == 'private')))",
            ".validate": "newData.hasChildren(['n','j']) && newData.child('n').isString() && newData.child('n').val().length >= 1 && newData.child('n').val().length <= 16 && newData.child('j').val() == now",
            "n": {
              ".validate": "newData.isString()"
            },
            "j": {
              ".validate": "newData.isNumber()"
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "bans": {
          ".read": "auth != null",
          "$uid": {
            ".write": "auth != null && (root.child('rooms').child($rid).child('meta/owner').val() == auth.uid && root.child('rooms').child($rid).child('meta/kind').val() == 'private') && $uid != auth.uid",
            ".validate": "newData.isBoolean()"
          }
        },
        "online": {
          ".read": "auth != null && ((root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) || root.child('rooms').child($rid).child('meta/kind').val() == 'everyone' || root.child('rooms').child($rid).child('meta/pub').val() == true)",
          "$uid": {
            ".write": "auth != null && ((auth.uid == $uid && (!newData.exists() || ((root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'))) || (!newData.exists() && (root.child('rooms').child($rid).child('meta/owner').val() == auth.uid && root.child('rooms').child($rid).child('meta/kind').val() == 'private')))",
            ".validate": "newData.hasChildren(['n','x','y','d','t']) && newData.child('n').isString() && newData.child('n').val().length >= 1 && newData.child('n').val().length <= 16",
            "n": {
              ".validate": "newData.isString()"
            },
            "x": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 140"
            },
            "y": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 100"
            },
            "d": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 3"
            },
            "m": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 1"
            },
            "h": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 2000"
            },
            "t": {
              ".validate": "newData.val() == now"
            },
            "a": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "e": {
              ".validate": "newData.isString() && newData.val().length <= 120"
            },
            "$other": {
              ".validate": false
            },
            "w": {
              ".validate": "newData.isString() && newData.val().matches(/^(island|ice|ember|wilds|sky)$/)"
            },
            "mh": {
              ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 5000"
            },
            "sp": {
              ".validate": "newData.isNumber() && newData.val() <= now"
            }
          }
        },
        "pos": {
          "$uid": {
            ".read": "auth != null && auth.uid == $uid",
            ".write": "auth != null && auth.uid == $uid && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
            ".validate": "newData.hasChildren(['x','y'])",
            "x": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 140"
            },
            "y": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 100"
            },
            "$other": {
              ".validate": false
            },
            "w": {
              ".validate": "newData.isString() && newData.val().matches(/^(island|ice|ember|wilds|sky)$/)"
            }
          }
        },
        "obj": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$i": {
            ".write": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'",
            ".validate": "$i.matches(/^[0-9]{1,5}$/) && newData.isString() && newData.val().length <= 1000"
          }
        },
        "flr": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$i": {
            ".write": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'",
            ".validate": "$i.matches(/^[0-9]{1,5}$/) && newData.isNumber() && (newData.val() == 0 || newData.val() == 1)"
          }
        },
        "chat": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$mid": {
            ".write": "auth != null && !data.exists() && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'",
            ".validate": "newData.hasChildren(['u','n','m','t']) && newData.child('u').val() == auth.uid && newData.child('n').isString() && newData.child('n').val().length >= 1 && newData.child('n').val().length <= 16 && newData.child('t').val() == now && newData.parent().parent().child('rl').child(auth.uid).val() == now",
            "u": {
              ".validate": "newData.isString()"
            },
            "n": {
              ".validate": "newData.isString()"
            },
            "m": {
              ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 200"
            },
            "t": {
              ".validate": "newData.isNumber()"
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "rl": {
          "$uid": {
            ".write": "auth != null && auth.uid == $uid && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
            ".validate": "newData.val() == now && (!data.exists() || now - data.val() >= 700)"
          }
        },
        "trades": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$tid": {
            ".write": "auth != null && !data.exists() && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && newData.child('a').val() == auth.uid",
            ".validate": "newData.hasChildren(['a','an','b','bn','st','t'])",
            "a": {
              ".validate": "newData.isString()"
            },
            "b": {
              ".validate": "newData.isString() && newData.val() != newData.parent().child('a').val() && newData.parent().parent().parent().child('members').child(newData.val()).exists()"
            },
            "an": {
              ".validate": "newData.isString() && newData.val().length <= 16"
            },
            "bn": {
              ".validate": "newData.isString() && newData.val().length <= 16"
            },
            "t": {
              ".validate": "newData.isNumber() && (data.exists() || newData.val() == now)"
            },
            "st": {
              ".write": "auth != null && (data.parent().child('a').val() == auth.uid || data.parent().child('b').val() == auth.uid)",
              ".validate": "newData.isString() && newData.val().matches(/^(ask|open|done|cancel)$/)"
            },
            "ao": {
              ".write": "auth != null && data.parent().child('a').val() == auth.uid",
              "$item": {
                ".validate": "$item.matches(/^[a-z0-9_]{1,24}$/) && newData.isNumber() && newData.val() >= 1 && newData.val() <= 999"
              }
            },
            "bo": {
              ".write": "auth != null && data.parent().child('b').val() == auth.uid",
              "$item": {
                ".validate": "$item.matches(/^[a-z0-9_]{1,24}$/) && newData.isNumber() && newData.val() >= 1 && newData.val() <= 999"
              }
            },
            "ar": {
              ".write": "auth != null && data.parent().child('a').val() == auth.uid",
              ".validate": "newData.isString() && newData.val().length <= 600"
            },
            "br": {
              ".write": "auth != null && data.parent().child('b').val() == auth.uid",
              ".validate": "newData.isString() && newData.val().length <= 600"
            },
            "ad": {
              ".write": "auth != null && data.parent().child('a').val() == auth.uid",
              ".validate": "newData.isBoolean()"
            },
            "bd": {
              ".write": "auth != null && data.parent().child('b').val() == auth.uid",
              ".validate": "newData.isBoolean()"
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "w": {
          "$wid": {
            ".validate": "$wid.matches(/^(island|ice|ember|wilds|sky)$/)",
            "obj": {
              ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
              "$i": {
                ".write": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'",
                ".validate": "$i.matches(/^[0-9]{1,5}$/) && newData.isString() && newData.val().length <= 1000"
              }
            },
            "flr": {
              ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
              "$i": {
                ".write": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open'",
                ".validate": "$i.matches(/^[0-9]{1,5}$/) && newData.isNumber() && (newData.val() == 0 || newData.val() == 1)"
              }
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "hits": {
          "$victim": {
            ".read": "auth != null && auth.uid == $victim",
            "$att": {
              ".write": "auth != null && auth.uid == $att && $victim != $att && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists()) && root.child('rooms').child($rid).child('meta/status').val() == 'open' && root.child('rooms').child($rid).child('members').child($victim).exists() && root.child('rooms').child($rid).child('online').child($att).exists() && root.child('rooms').child($rid).child('online').child($victim).exists() && root.child('rooms').child($rid).child('online').child($att).child('w').val() == root.child('rooms').child($rid).child('online').child($victim).child('w').val() && root.child('rooms').child($rid).child('online').child($att).child('x').val() - root.child('rooms').child($rid).child('online').child($victim).child('x').val() <= 2.5 && root.child('rooms').child($rid).child('online').child($victim).child('x').val() - root.child('rooms').child($rid).child('online').child($att).child('x').val() <= 2.5 && root.child('rooms').child($rid).child('online').child($att).child('y').val() - root.child('rooms').child($rid).child('online').child($victim).child('y').val() <= 2.5 && root.child('rooms').child($rid).child('online').child($victim).child('y').val() - root.child('rooms').child($rid).child('online').child($att).child('y').val() <= 2.5 && root.child('rooms').child($rid).child('online').child($victim).child('h').val() > 0 && (!root.child('rooms').child($rid).child('online').child($victim).child('sp').exists() || now - root.child('rooms').child($rid).child('online').child($victim).child('sp').val() > 3000) && !(root.child('config').child('king').val() == $victim && root.child('king').child('protect').val() == true)",
              ".validate": "newData.hasChildren(['d','t','w']) && newData.parent().parent().parent().child('acd').child(auth.uid).val() == now",
              "d": {
                ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 60"
              },
              "t": {
                ".validate": "newData.val() == now"
              },
              "w": {
                ".validate": "newData.isString() && newData.val() == root.child('rooms').child($rid).child('online').child($att).child('w').val()"
              },
              "$other": {
                ".validate": false
              }
            }
          }
        },
        "acd": {
          "$uid": {
            ".write": "auth != null && auth.uid == $uid && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
            ".validate": "newData.val() == now && (!data.exists() || now - data.val() >= 450)"
          }
        },
        "kills": {
          ".read": "auth != null && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
          "$kid": {
            ".write": "auth != null && !data.exists() && (root.child('rooms').child($rid).child('members').child(auth.uid).exists() && !root.child('rooms').child($rid).child('bans').child(auth.uid).exists())",
            ".validate": "newData.hasChildren(['k','v','t','w']) && newData.child('v').val() == auth.uid && newData.child('k').val() != auth.uid && newData.child('t').val() == now && root.child('rooms').child($rid).child('hits').child(auth.uid).child(newData.child('k').val()).exists()",
            "k": {
              ".validate": "newData.isString()"
            },
            "v": {
              ".validate": "newData.isString()"
            },
            "t": {
              ".validate": "newData.isNumber()"
            },
            "w": {
              ".validate": "newData.isString() && newData.val().matches(/^(island|ice|ember|wilds|sky)$/)"
            },
            "$other": {
              ".validate": false
            }
          }
        },
        "$other": {
          ".validate": false
        }
      }
    }
  }
}
